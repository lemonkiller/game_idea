// 抽取引擎：亲和度加权抽取、多抽、三类冲突检查、锁感知修复、主副混搭。
// 契约见 docs/schema.md。挂 window.GIG.engine。
window.GIG = window.GIG || {};

(function () {
    var GIG = window.GIG;

    var MAX_REPAIR_ROUNDS = 40;
    var MAX_OUTER_RETRIES = 20;

    // ---------------------------------------------------------------------
    // 基础工具
    // ---------------------------------------------------------------------
    function overlapCount(a, b) {
        if (!Array.isArray(a) || !Array.isArray(b)) return 0;
        var n = 0;
        for (var i = 0; i < a.length; i++) {
            if (b.indexOf(a[i]) !== -1) n++;
        }
        return n;
    }

    // 单锚点五维属性亲和度，0 到 100
    function affinity(anchor, item) {
        if (!anchor || !item) return 50;
        var score = 0;
        if (overlapCount(anchor.pace, item.pace) > 0) score += 20;
        if (overlapCount(anchor.tone, item.tone) > 0) score += 20;
        if (overlapCount(anchor.combat, item.combat) > 0) score += 25;
        if (overlapCount(anchor.space, item.space) > 0) score += 20;
        if (overlapCount(anchor.scale, item.scale) > 0) score += 15;
        return score;
    }

    // 多参考锚点加权亲和度
    function crossAffinity(refs, item) {
        if (!refs || refs.length === 0) return 50;
        var totalWeight = 0;
        var weightedSum = 0;
        refs.forEach(function (ref) {
            if (!ref || !ref.obj) return;
            var w = typeof ref.weight === 'number' ? ref.weight : 1;
            weightedSum += affinity(ref.obj, item) * w;
            totalWeight += w;
        });
        if (totalWeight === 0) return 50;
        return Math.round(weightedSum / totalWeight);
    }

    // 权重分档，沿用旧实现
    function affinityWeight(aff) {
        if (aff >= 80) return 18;
        if (aff >= 60) return 9;
        if (aff >= 40) return 3;
        return 0.35;
    }

    function pickWeighted(pool, refs, excludeNames, rand, weightFactor) {
        if (!Array.isArray(pool) || pool.length === 0) return null;
        var excluded = excludeNames || [];
        var available = pool.filter(function (item) {
            return excluded.indexOf(item.name) === -1;
        });
        if (available.length === 0) return null;

        var weights = available.map(function (item) {
            var w = affinityWeight(crossAffinity(refs, item));
            if (typeof weightFactor === 'function') {
                w *= weightFactor(item);
                if (w <= 0) w = 0.0001;
            }
            return w;
        });
        var total = weights.reduce(function (s, w) { return s + w; }, 0);
        var r = rand() * total;
        for (var i = 0; i < available.length; i++) {
            r -= weights[i];
            if (r <= 0) return available[i];
        }
        return available[available.length - 1];
    }

    // ---------------------------------------------------------------------
    // 交叉参考组：每条轴依赖哪几条轴，以及用户锁定的轴追加进参考组
    // ---------------------------------------------------------------------
    var REF_TABLE = {
        // time 与 spaceform 是结构轴，不参照任何成品轴，独立抽取；
        // 显式声明空数组，表示不回退到 genre，见 getCrossRefs。
        time:      [],
        spaceform: [],
        genre:    [{ key: 'mechanic', weight: 0.4 }, { key: 'loop', weight: 0.3 }, { key: 'level', weight: 0.3 }],
        mechanic: [{ key: 'genre', weight: 0.55 }, { key: 'goal', weight: 0.25 }, { key: 'level', weight: 0.2 }],
        loop:     [{ key: 'genre', weight: 0.6 }, { key: 'goal', weight: 0.4 }],
        goal:     [{ key: 'genre', weight: 0.5 }, { key: 'loop', weight: 0.3 }, { key: 'level', weight: 0.2 }],
        level:    [{ key: 'genre', weight: 0.5 }, { key: 'loop', weight: 0.3 }, { key: 'mechanic', weight: 0.2 }],
        control:  [{ key: 'genre', weight: 0.6 }, { key: 'mechanic', weight: 0.4 }],
        players:  [{ key: 'genre', weight: 0.6 }, { key: 'input', weight: 0.4 }],
        era:      [{ key: 'genre', weight: 0.4 }, { key: 'tone', weight: 0.3 }, { key: 'subject', weight: 0.3 }],
        subject:  [{ key: 'genre', weight: 0.4 }, { key: 'era', weight: 0.3 }, { key: 'tone', weight: 0.3 }],
        hook:     [{ key: 'era', weight: 0.35 }, { key: 'subject', weight: 0.4 }, { key: 'tone', weight: 0.25 }],
        cast:     [{ key: 'subject', weight: 0.4 }, { key: 'tone', weight: 0.3 }, { key: 'hook', weight: 0.3 }],
        view:     [{ key: 'genre', weight: 0.6 }, { key: 'level', weight: 0.4 }],
        tone:     [{ key: 'genre', weight: 0.35 }, { key: 'era', weight: 0.3 }, { key: 'subject', weight: 0.35 }],
        art:      [{ key: 'genre', weight: 0.35 }, { key: 'view', weight: 0.3 }, { key: 'tone', weight: 0.35 }],
        audio:    [{ key: 'genre', weight: 0.3 }, { key: 'tone', weight: 0.35 }, { key: 'art', weight: 0.35 }],
        limit:    [{ key: 'genre', weight: 0.5 }, { key: 'scope', weight: 0.5 }],
        platform: [{ key: 'genre', weight: 0.5 }, { key: 'view', weight: 0.5 }],
        input:    [{ key: 'genre', weight: 0.4 }, { key: 'platform', weight: 0.6 }],
        scope:    [{ key: 'genre', weight: 0.5 }, { key: 'limit', weight: 0.5 }],
        business: [{ key: 'genre', weight: 0.5 }, { key: 'scope', weight: 0.5 }],
        fun:      [{ key: 'genre', weight: 0.5 }, { key: 'mechanic', weight: 0.5 }],
        audience: [{ key: 'genre', weight: 0.5 }, { key: 'tone', weight: 0.5 }]
    };

    var DRAW_ORDER = [
        'genre', 'time', 'spaceform', 'subject', 'era', 'mechanic', 'hook', 'cast',
        'loop', 'goal', 'level', 'control', 'players',
        'view', 'tone', 'art', 'audio',
        'limit', 'scope', 'platform', 'input', 'business', 'fun', 'audience'
    ];

    function firstOf(value) {
        if (Array.isArray(value)) return value[0] || null;
        return value || null;
    }

    // 取某轴的参考锚点。锁定且已选中的轴一定进入参考组。
    function getCrossRefs(key, sel, lockedKeys) {
        var refs = [];
        var used = {};
        var declared = Object.prototype.hasOwnProperty.call(REF_TABLE, key);
        var table = declared ? REF_TABLE[key] : [{ key: 'genre', weight: 1 }];
        table.forEach(function (entry) {
            if (entry.key === key) return;
            var obj = firstOf(sel[entry.key]);
            if (!obj) return;
            refs.push({ obj: obj, weight: entry.weight });
            used[entry.key] = true;
        });
        if (lockedKeys && lockedKeys.forEach) {
            lockedKeys.forEach(function (lockedKey) {
                if (lockedKey === key || used[lockedKey]) return;
                var obj = firstOf(sel[lockedKey]);
                if (!obj) return;
                refs.push({ obj: obj, weight: 0.7 });
                used[lockedKey] = true;
            });
        }
        // 兜底回退到 genre 只给未显式声明的轴；显式声明为空数组的轴（结构轴）独立抽取
        if (refs.length === 0 && !(declared && table.length === 0)) {
            var g = firstOf(sel.genre);
            if (g && key !== 'genre') refs.push({ obj: g, weight: 1 });
        }
        return refs;
    }

    // ---------------------------------------------------------------------
    // 冲突检查。返回违规列表，空的即通过。
    // ---------------------------------------------------------------------
    function collectEntries(sel) {
        var out = [];
        Object.keys(sel).forEach(function (key) {
            var list = Array.isArray(sel[key]) ? sel[key] : [sel[key]];
            list.forEach(function (item) {
                if (item) out.push({ axis: key, item: item });
            });
        });
        return out;
    }

    function tagsOf(entries, skip) {
        var set = {};
        entries.forEach(function (entry) {
            if (skip && entry === skip) return;
            (entry.item.tags || []).forEach(function (t) { set[t] = true; });
        });
        return set;
    }

    function axesCarrying(entries, tag) {
        var axes = [];
        entries.forEach(function (entry) {
            if ((entry.item.tags || []).indexOf(tag) !== -1 && axes.indexOf(entry.axis) === -1) {
                axes.push(entry.axis);
            }
        });
        return axes;
    }

    function checkTagExclusions(sel, entries, exclusions) {
        var violations = [];
        var union = tagsOf(entries);
        exclusions.forEach(function (pair) {
            if (!union[pair[0]] || !union[pair[1]]) return;
            var axes = axesCarrying(entries, pair[0]);
            axesCarrying(entries, pair[1]).forEach(function (k) {
                if (axes.indexOf(k) === -1) axes.push(k);
            });
            violations.push({
                kind: 'tag-exclusion',
                tags: [pair[0], pair[1]],
                axes: axes,
                detail: '标记互斥：' + pair[0] + ' 与 ' + pair[1] + ' 不得同时出现'
            });
        });
        return violations;
    }

    function checkBans(entries) {
        var violations = [];
        entries.forEach(function (entry) {
            var bans = entry.item.bans || [];
            if (bans.length === 0) return;
            var others = tagsOf(entries, entry);
            bans.forEach(function (tag) {
                if (!others[tag]) return;
                var axes = [entry.axis];
                axesCarrying(entries, tag).forEach(function (k) {
                    if (axes.indexOf(k) === -1) axes.push(k);
                });
                violations.push({
                    kind: 'bans',
                    tags: [tag],
                    axes: axes,
                    detail: '「' + entry.item.name + '」排斥标记 ' + tag
                });
            });
        });
        return violations;
    }

    function checkRequires(entries) {
        var violations = [];
        entries.forEach(function (entry) {
            var requires = entry.item.requires || [];
            if (requires.length === 0) return;
            var others = tagsOf(entries, entry);
            requires.forEach(function (tag) {
                if (others[tag]) return;
                violations.push({
                    kind: 'requires',
                    tags: [tag],
                    axes: [entry.axis],
                    detail: '「' + entry.item.name + '」需要标记 ' + tag + '，当前没有任何词条提供'
                });
            });
        });
        return violations;
    }


    function checkAll(sel, ctx) {
        var entries = collectEntries(sel);
        var violations = [];
        // 顺序按契约：互斥表、bans、requires
        violations = violations
            .concat(checkTagExclusions(sel, entries, ctx.exclusions))
            .concat(checkBans(entries))
            .concat(checkRequires(entries));
        return violations;
    }

    // ---------------------------------------------------------------------
    // 主副混搭
    // ---------------------------------------------------------------------
    function decideInterlock(primary, secondary) {
        if (!primary || !secondary) return null;
        var combat = overlapCount(primary.combat, secondary.combat) > 0;
        var pace = overlapCount(primary.pace, secondary.pace) > 0;
        if (combat) {
            return {
                mode: '机制嫁接',
                rule: '两条类型共享 combat 属性',
                detail: '把副类型的核心动作做成主类型内部的一个子系统：主类型的一局中插进一段副类型的操作段落，共用同一张地图与同一套胜负判定。'
            };
        }
        if (pace) {
            return {
                mode: '结构嵌套',
                rule: '两条类型共享 pace 属性',
                detail: '把副类型的一局结构塞进主类型的一局之内，形成内外两层：外层用主类型的循环推进，内层用副类型的短局作为阶段目标。'
            };
        }
        return {
            mode: '主题重写',
            rule: '两条类型不共享 combat 与 pace 属性',
            detail: '用副类型的目标替换主类型的目标，主类型的操作手段不变：玩家仍按主类型的方式行动，但每局要达成的条件换成副类型的条件。'
        };
    }

    // ---------------------------------------------------------------------
    // 约束传播：已用标记集合 + 候选预过滤，抽完再修复只作兜底
    // ---------------------------------------------------------------------
    // singleValue 族的族内两两互斥：同族取值描述同一件事，任何两个不同取值都不该同场
    function familyExclusionPairs(vocab) {
        var pairs = [];
        (vocab || GIG.tagVocab || []).forEach(function (family) {
            if (!family || family.singleValue !== true) return;
            var free = family.freeTags || [];
            var tags = (family.tags || []).map(function (t) { return t.tag; })
                .filter(function (t) { return free.indexOf(t) === -1; });
            for (var i = 0; i < tags.length; i++) {
                for (var k = i + 1; k < tags.length; k++) pairs.push([tags[i], tags[k]]);
            }
        });
        return pairs;
    }

    // 显式配对与族内配对合并成一份互斥表，按字典序去重
    function expandExclusions(exclusions, vocab) {
        var list = (exclusions || []).concat(familyExclusionPairs(vocab));
        var seen = {};
        var out = [];
        list.forEach(function (pair) {
            if (!pair || pair.length !== 2) return;
            var key = pair.slice().sort().join('|');
            if (seen[key]) return;
            seen[key] = true;
            out.push(pair);
        });
        return out;
    }

    function buildConflictMap(exclusions, vocab) {
        var map = {};
        expandExclusions(exclusions, vocab).forEach(function (pair) {
            (map[pair[0]] = map[pair[0]] || {})[pair[1]] = true;
            (map[pair[1]] = map[pair[1]] || {})[pair[0]] = true;
        });
        return map;
    }

    function conflictsWithTags(tags, usedTags, conflictMap) {
        var list = tags || [];
        for (var i = 0; i < list.length; i++) {
            var clash = conflictMap[list[i]];
            if (!clash) continue;
            for (var k in clash) {
                if (usedTags[k]) return true;
            }
        }
        return false;
    }

    function conflictCountWithTags(tags, usedTags, conflictMap) {
        var n = 0;
        var list = tags || [];
        for (var i = 0; i < list.length; i++) {
            var clash = conflictMap[list[i]];
            if (!clash) continue;
            for (var k in clash) {
                if (usedTags[k]) n++;
            }
        }
        return n;
    }

    function mergeTags(usedTags, tags) {
        (tags || []).forEach(function (tag) { usedTags[tag] = true; });
    }

    function addTagCounts(target, tags) {
        (tags || []).forEach(function (tag) {
            target[tag] = (target[tag] || 0) + 1;
        });
    }

    function removeTagCounts(target, tags) {
        (tags || []).forEach(function (tag) {
            if (target[tag]) target[tag]--;
        });
    }

    function namesOf(items) {
        return (items || []).map(function (item) { return item && item.name; });
    }

    // 为某轴重抽时重建已用标记：跳过该轴，只保留要留下的同轴词条
    function usedTagsForRedraw(ctx, key, keepNames) {
        var used = {};
        ctx.usedBans = {};
        ctx.usedCombat = {};
        ctx.usedSpace = {};
        Object.keys(ctx.sel).forEach(function (axisKey) {
            (ctx.sel[axisKey] || []).forEach(function (item) {
                if (!item) return;
                if (axisKey === key && keepNames.indexOf(item.name) === -1) return;
                mergeTags(used, item.tags);
                mergeTags(ctx.usedBans, item.bans);
                mergeTags(ctx.usedCombat, item.combat);
                mergeTags(ctx.usedSpace, item.space);
            });
        });
        return used;
    }

    function tagsHitBans(tags, usedBans) {
        var list = tags || [];
        for (var i = 0; i < list.length; i++) {
            if (usedBans[list[i]]) return true;
        }
        return false;
    }

    function overlapOf(a, b) {
        if (!Array.isArray(a) || !Array.isArray(b)) return false;
        for (var i = 0; i < a.length; i++) {
            if (b.indexOf(a[i]) !== -1) return true;
        }
        return false;
    }

    // combat 硬兼容：候选的 combat 与已选词条的 combat 并集必须有交集，任一侧为空视为通过
    function combatMismatch(item, usedCombat) {
        var mine = item && item.combat;
        if (!Array.isArray(mine) || mine.length === 0) return false;
        var usedKeys = Object.keys(usedCombat);
        if (usedKeys.length === 0) return false;
        return !overlapOf(mine, usedKeys);
    }

    // space 硬兼容：候选的 space 与已选词条的 space 并集必须有交集，任一侧为空视为通过
    function spaceMismatch(item, usedSpace) {
        var mine = item && item.space;
        if (!Array.isArray(mine) || mine.length === 0) return false;
        var usedKeys = Object.keys(usedSpace);
        if (usedKeys.length === 0) return false;
        return !overlapOf(mine, usedKeys);
    }

    function filterPool(pool, excludeNames, usedTags, usedBans, usedCombat, usedSpace, conflictMap) {
        var ok = [];
        var prevented = 0;
        var combatRejected = 0;
        var spaceRejected = 0;
        for (var i = 0; i < pool.length; i++) {
            var item = pool[i];
            if (excludeNames.indexOf(item.name) !== -1) continue;
            if (conflictsWithTags(item.tags, usedTags, conflictMap)
                || tagsHitBans(item.tags, usedBans)
                || tagsHitBans(item.bans, usedTags)) {
                prevented++;
                continue;
            }
            if (combatMismatch(item, usedCombat)) {
                prevented++;
                combatRejected++;
                continue;
            }
            if (spaceMismatch(item, usedSpace)) {
                prevented++;
                spaceRejected++;
                continue;
            }
            ok.push(item);
        }
        return { ok: ok, prevented: prevented, combatRejected: combatRejected, spaceRejected: spaceRejected };
    }

    // 结构性依赖：本词条需要其他词条提供的标记，已满足的从待办里划掉
    function missingRequires(item, usedTags) {
        var requires = item && item.requires ? item.requires : [];
        var miss = [];
        for (var i = 0; i < requires.length; i++) {
            if (!usedTags[requires[i]]) miss.push(requires[i]);
        }
        return miss;
    }

    function providesAny(item, pending) {
        var tags = item && item.tags ? item.tags : [];
        for (var i = 0; i < tags.length; i++) {
            if (pending[tags[i]]) return true;
        }
        return false;
    }

    function settleRequires(item, usedTags, pending) {
        var requires = item && item.requires ? item.requires : [];
        for (var i = 0; i < requires.length; i++) {
            if (usedTags[requires[i]]) delete pending[requires[i]];
            else pending[requires[i]] = true;
        }
    }

    // 抽一条：先按已用标记与已用排斥过滤，再优先满足结构依赖；
    // 过滤后为空时退化到冲突最少的候选并记账
    // 硬兼容锚点：主类型（genre 第一条）的 combat 与 space；主类型还没抽时用已选并集
    function combatAnchor(ctx) {
        if (ctx.anchorCombat && Object.keys(ctx.anchorCombat).length > 0) return ctx.anchorCombat;
        return ctx.usedCombat;
    }

    function syncAnchorCombat(ctx) {
        var genre = ctx.sel.genre && ctx.sel.genre[0];
        if (!genre) return;
        var anchor = {};
        mergeTags(anchor, genre.combat);
        ctx.anchorCombat = anchor;
    }

    // 空间形态只约束动作与空间实体能做到什么，也就是机制、关卡、操控对象三条轴；
    // 它不约束输入设备、乐趣来源与体量这些与空间无关的轴，所以只有这三条轴跟空间形态。
    var SPACEFORM_ANCHOR_AXES = { mechanic: true, level: true, control: true };
    // 重抽 spaceform 后按新空间锚点复核的三条轴，顺序固定：机制先，关卡与操控后。
    // 这三条轴的空间锚点被 spaceform 替换，其余轴仍跟主类型，不在复核范围。
    var SPACEFORM_RECHECK_AXES = ['mechanic', 'level', 'control'];

    function spaceAnchor(ctx) {
        // 按当前轴选锚点：动作与空间实体类轴跟空间形态，其余轴跟主类型
        if (SPACEFORM_ANCHOR_AXES[ctx.currentAxisKey]
            && ctx.anchorSpaceForm && Object.keys(ctx.anchorSpaceForm).length > 0) {
            return ctx.anchorSpaceForm;
        }
        if (ctx.anchorSpace && Object.keys(ctx.anchorSpace).length > 0) return ctx.anchorSpace;
        return ctx.usedSpace;
    }

    // 空间锚点同时维护两个：anchorSpace 取主类型玩法类型的 space，
    // anchorSpaceForm 取已选 spaceform 词条的 space，没抽出时置为空对象。
    // 哪条轴用哪一个由 spaceAnchor 按轴决定。
    function syncAnchorSpace(ctx) {
        var genre = ctx.sel.genre && ctx.sel.genre[0];
        if (genre) {
            var anchor = {};
            mergeTags(anchor, genre.space);
            ctx.anchorSpace = anchor;
        }
        var spaceform = ctx.sel.spaceform && ctx.sel.spaceform[0];
        ctx.anchorSpaceForm = {};
        if (spaceform) mergeTags(ctx.anchorSpaceForm, spaceform.space);
    }


    // 重抽空间形态之后，把已经按旧空间锚点抽出的三条轴拉回一致。
    // 顺序固定：机制先，关卡与操控后；每次重抽后立刻重同步空间锚点，后续轴才读得到新锚点。
    // 机制轴的重抽只换头一条并保留其余，被保留的旧词条可能同样脱节，所以先剔掉脱节词条再重抽，
    // 条数不足原数就按同一套过滤补抽；一条都不剩时整轴重画，核心机制与条数由 drawAxisBody 保证。
    function reconcileSpaceformAxes(ctx) {
        for (var i = 0; i < SPACEFORM_RECHECK_AXES.length; i++) {
            var key = SPACEFORM_RECHECK_AXES[i];
            if (!ctx.axisMap[key]) continue;
            if (ctx.lockedKeys && ctx.lockedKeys.has && ctx.lockedKeys.has(key)) continue;
            var picks = ctx.sel[key] || [];
            var keep = picks.filter(function (item) { return !spaceMismatch(item, ctx.anchorSpaceForm); });
            if (keep.length === picks.length) continue;
            if (keep.length === 0) {
                // 整轴重画前重建已用标记，与重抽其它轴的做法一致
                ctx.sel[key] = [];
                ctx.usedTags = usedTagsForRedraw(ctx, key, []);
                ctx.sel[key] = drawAxis(ctx.axisMap[key], ctx) || [];
            } else {
                ctx.sel[key] = keep;
                redrawAxis(key, ctx);
                refillAxisCompat(key, ctx, picks.length);
            }
            syncAnchorSpace(ctx);
        }
    }

    // 补抽到原条数，机制轴的第一条仍按核心机制优先，与顺序抽取一致
    function refillAxisCompat(key, ctx, want) {
        var axis = ctx.axisMap[key];
        var pool = ctx.data[key] || [];
        var target = Math.min(Math.max(1, axis.maxPicks || 1), Math.max(want, axis.minPicks || 1));
        ctx.currentAxisKey = key;
        while ((ctx.sel[key] || []).length < target) {
            var picks = ctx.sel[key] || [];
            var refs = getCrossRefs(key, ctx.sel, ctx.lockedKeys);
            ctx.usedTags = usedTagsForRedraw(ctx, key, namesOf(picks));
            var source = pool;
            if (key === 'mechanic' && picks.length === 0) {
                var cores = pool.filter(function (item) { return item.weight === 'core'; });
                if (cores.length > 0) source = cores;
            }
            var next = chooseOne(source, refs, namesOf(picks), ctx);
            if (!next) break;
            ctx.sel[key] = picks.concat([next]);
        }
    }

    // skipHardCompat 为真时跳过 combat 与 space 两条硬兼容：副类型混搭走参数，
    // 结构轴（time、spaceform）走 ctx.skipHardCompat 开关，见 drawAxis 的包装。
    function chooseOne(pool, refs, excludeNames, ctx, skipHardCompat) {
        if (!pool || pool.length === 0) return null;
        var excluded = excludeNames || [];
        var skip = skipHardCompat === true || ctx.skipHardCompat === true;
        var combatPool = skip ? {} : combatAnchor(ctx);
        var spacePool = skip ? {} : spaceAnchor(ctx);
        var filtered = filterPool(pool, excluded, ctx.usedTags, ctx.usedBans, combatPool, spacePool, ctx.conflictMap);
        ctx.counters.prevented += filtered.prevented;
        ctx.counters.combatMismatch += filtered.combatRejected;
        ctx.counters.spaceMismatch += filtered.spaceRejected;
        var pick = null;
        if (filtered.ok.length > 0) {
            // 结构依赖用软权重：依赖已满足的照常抽，缺依赖的降权但仍可能被抽到，
            // 能补上待办标记的加倍，避免依赖轴被整体饿死
            var factorCache = {};
            var factor = function (item) {
                if (factorCache[item.name] === undefined) {
                    var miss = missingRequires(item, ctx.usedTags);
                    var w = 1;
                    if (miss.length > 0) {
                        // 后续还有轴能提供这些标记就只轻微降权，供给已经没了才重降
                        var possible = true;
                        for (var i = 0; i < miss.length; i++) {
                            var tag = miss[i];
                            // 后续轴有词条带这个标记，且带它的词条不会被已用标记挤掉，才算还有供给
                            if (!ctx.upcoming[tag] || conflictsWithTags([tag], ctx.usedTags, ctx.conflictMap)) {
                                possible = false;
                                break;
                            }
                        }
                        if (!possible) w = ctx.inRepair ? 0.0001 : 0.05;
                        else w = ctx.inRepair ? 1 : 0.75;
                    }
                    if (providesAny(item, ctx.pending)) w *= 4;
                    factorCache[item.name] = w;
                }
                return factorCache[item.name];
            };
            pick = pickWeighted(filtered.ok, refs, [], ctx.rand, factor);
        } else {
            var best = [];
            var bestN = Infinity;
            var hardBest = [];
            var hardBestN = Infinity;
            for (var i = 0; i < pool.length; i++) {
                var item = pool[i];
                if (excluded.indexOf(item.name) !== -1) continue;
                var n = conflictCountWithTags(item.tags, ctx.usedTags, ctx.conflictMap);
                if (n < bestN) {
                    bestN = n;
                    best = [item];
                } else if (n === bestN) {
                    best.push(item);
                }
                // 硬兼容候选单独按冲突对数分档，冲突数只在硬兼容集合内部比较
                if (!skip && !combatMismatch(item, combatPool) && !spaceMismatch(item, spacePool)) {
                    if (n < hardBestN) {
                        hardBestN = n;
                        hardBest = [item];
                    } else if (n === hardBestN) {
                        hardBest.push(item);
                    }
                }
            }
            // 两级：先取通过 combat 与 space 硬兼容的候选里冲突最少的；一条都不通过才退回全部最少冲突候选，
            // 并记一次放松硬兼容。副类型混搭本来就跳过硬兼容，不进第一级。
            var relaxed = !skip && hardBest.length === 0;
            pick = pickWeighted(relaxed || skip ? best : hardBest, refs, [], ctx.rand);
            if (pick) {
                ctx.counters.degraded++;
                if (relaxed) ctx.counters.relaxedHardCompat++;
            }
        }
        if (pick) {
            mergeTags(ctx.usedTags, pick.tags);
            mergeTags(ctx.usedBans, pick.bans);
            mergeTags(ctx.usedCombat, pick.combat);
            mergeTags(ctx.usedSpace, pick.space);
            settleRequires(pick, ctx.usedTags, ctx.pending);
        }
        return pick;
    }

    // ---------------------------------------------------------------------
    // 单轴抽取
    // ---------------------------------------------------------------------
    function pickCount(axis, poolLength, rand) {
        var lo = Math.max(1, axis.minPicks || 1);
        var hi = Math.max(lo, axis.maxPicks || 1);
        var count = lo + Math.floor(rand() * (hi - lo + 1));
        if (count > poolLength) count = poolLength;
        if (count < 1) count = 0;
        return count;
    }

    // time 与 spaceform 是结构维，不是动作维：用动作层的 combat 与 space 硬兼容筛它们，
    // 拦掉的是「不般配」而非「不可能」。抽这两条轴时整体跳过硬兼容，抽完复位开关。
    function drawAxis(axis, ctx) {
        var prevSkip = ctx.skipHardCompat;
        if (axis.key === 'time' || axis.key === 'spaceform') ctx.skipHardCompat = true;
        try {
            return drawAxisBody(axis, ctx);
        } finally {
            ctx.skipHardCompat = prevSkip;
        }
    }

    function drawAxisBody(axis, ctx) {
        var key = axis.key;
        // 当前轴键供 spaceAnchor 按轴选空间锚点
        ctx.currentAxisKey = key;
        var pool = ctx.data[key] || [];
        var refs = getCrossRefs(key, ctx.sel, ctx.lockedKeys);
        if (pool.length === 0) return [];

        // 玩法类型双抽：主类型先抽，副类型从其他分组抽
        if (key === 'genre' && axis.maxPicks >= 2) {
            var count = pickCount(axis, pool.length, ctx.rand);
            if (count < 2) {
                var solo = chooseOne(pool, refs, [], ctx);
                return solo ? [solo] : [];
            }
            var primary = chooseOne(pool, refs, [], ctx);
            if (!primary) return [];
            ctx.anchorCombat = {};
            mergeTags(ctx.anchorCombat, primary.combat);
            ctx.anchorSpace = {};
            mergeTags(ctx.anchorSpace, primary.space);
            // 两条玩法类型之间不要求 combat 与 space 交集，后续轴才与主类型的并集求交
            var secondary = chooseOne(pool, refs, [primary.name], ctx, true);
            if (!secondary) {
                var fallback = chooseOne(pool, refs, [primary.name], ctx);
                return fallback ? [primary, fallback] : [primary];
            }
            return [primary, secondary];
        }

        // 机制至少一条核心机制
        if (key === 'mechanic') {
            var n = pickCount(axis, pool.length, ctx.rand);
            if (n === 0) return [];
            var result = [];
            var corePool = pool.filter(function (item) { return item.weight === 'core'; });
            var first = chooseOne(corePool.length > 0 ? corePool : pool, refs, [], ctx);
            if (first) result.push(first);
            for (var i = 1; i < n; i++) {
                var next = chooseOne(pool, refs, namesOf(result), ctx);
                if (!next) break;
                result.push(next);
            }
            return result;
        }

        var want = pickCount(axis, pool.length, ctx.rand);
        var picks = [];
        for (var j = 0; j < want; j++) {
            var item = chooseOne(pool, refs, namesOf(picks), ctx);
            if (!item) break;
            picks.push(item);
        }
        return picks;
    }

    // 重抽某轴：先按当前选区重建已用标记，再走同一套过滤抽取
    // 结构轴的重抽同样跳过硬兼容，理由见 drawAxis。
    function redrawAxis(key, ctx) {
        var prevSkip = ctx.skipHardCompat;
        if (key === 'time' || key === 'spaceform') ctx.skipHardCompat = true;
        try {
            redrawAxisBody(key, ctx);
        } finally {
            ctx.skipHardCompat = prevSkip;
        }
    }

    function redrawAxisBody(key, ctx) {
        // 当前轴键供 spaceAnchor 按轴选空间锚点
        ctx.currentAxisKey = key;
        var axis = ctx.axisMap[key];
        if (!axis) return;
        var pool = ctx.data[key] || [];
        if (pool.length === 0) return;
        var old = ctx.sel[key] || [];
        var refs = getCrossRefs(key, ctx.sel, ctx.lockedKeys);

        if (key === 'genre' && old.length >= 2) {
            // 保留亲和度较高的一条，重抽另一条；同组不再拦
            var aff0 = crossAffinity(refs, old[0]);
            var aff1 = crossAffinity(refs, old[1]);
            var keepIndex = aff0 >= aff1 ? 0 : 1;
            var keep = old[keepIndex];
            ctx.usedTags = usedTagsForRedraw(ctx, key, [keep.name]);
            var next = chooseOne(pool, refs, [keep.name], ctx, true);
            if (next) {
                ctx.sel[key] = keepIndex === 0 ? [keep, next] : [next, keep];
            }
            return;
        }

        if (key === 'mechanic' && old.length > 0) {
            var keepPicks = old.slice(1);
            ctx.usedTags = usedTagsForRedraw(ctx, key, namesOf(keepPicks));
            var newPick = chooseOne(pool, refs, namesOf(old), ctx);
            if (!newPick) return;
            var nextPicks = [newPick].concat(keepPicks);
            var hasCore = nextPicks.some(function (item) { return item.weight === 'core'; });
            if (!hasCore) {
                var cores = pool.filter(function (item) {
                    return item.weight === 'core' && nextPicks.every(function (p) { return p.name !== item.name; });
                });
                var corePick = chooseOne(cores, refs, [], ctx);
                if (corePick) nextPicks[0] = corePick;
            }
            ctx.sel[key] = nextPicks;
            return;
        }

        ctx.usedTags = usedTagsForRedraw(ctx, key, []);
        var oldNames = namesOf(old);
        var want = Math.max(1, old.length);
        var picks = [];
        for (var i = 0; i < want; i++) {
            var item = chooseOne(pool, refs, oldNames.concat(namesOf(picks)), ctx);
            if (!item) item = chooseOne(pool, refs, namesOf(picks), ctx);
            if (!item) break;
            picks.push(item);
        }
        if (picks.length === 0) return;
        ctx.sel[key] = picks;
    }

    // ---------------------------------------------------------------------
    // 亲和度统计
    // ---------------------------------------------------------------------
    function axisAffinity(key, ctx) {
        var value = ctx.sel[key];
        if (!value) return null;
        var list = Array.isArray(value) ? value : [value];
        if (list.length === 0) return null;
        var refs = getCrossRefs(key, ctx.sel, ctx.lockedKeys);
        var sum = 0;
        list.forEach(function (item) { sum += crossAffinity(refs, item); });
        return Math.round(sum / list.length);
    }

    function affinityMap(ctx) {
        var out = {};
        Object.keys(ctx.sel).forEach(function (key) {
            var aff = axisAffinity(key, ctx);
            if (aff !== null) out[key] = aff;
        });
        return out;
    }

    function avgAffinity(map) {
        var keys = Object.keys(map);
        if (keys.length === 0) return 0;
        var sum = keys.reduce(function (s, k) { return s + map[k]; }, 0);
        return Math.round(sum / keys.length);
    }

    // ---------------------------------------------------------------------
    // 修复：取第一条违规，在涉及的轴里挑未锁定且亲和度最低的轴重抽
    // ---------------------------------------------------------------------
    function chooseTarget(violation, ctx) {
        var candidates = (violation.axes || []).filter(function (key) {
            return ctx.axisMap[key] &&
                !(ctx.lockedKeys && ctx.lockedKeys.has && ctx.lockedKeys.has(key)) &&
                (ctx.data[key] || []).length > 0;
        });
        if (candidates.length === 0) return null;
        var best = null;
        var bestAff = Infinity;
        candidates.forEach(function (key) {
            var aff = axisAffinity(key, ctx);
            if (aff === null) aff = 50;
            if (aff < bestAff) {
                bestAff = aff;
                best = key;
            }
        });
        return best;
    }

    function describePicks(value) {
        var list = Array.isArray(value) ? value : [value];
        return list.map(function (item) { return item ? item.name : ''; }).join('、');
    }

    function runRepair(ctx, trace) {
        var rounds = 0;
        while (rounds < MAX_REPAIR_ROUNDS) {
            var violations = checkAll(ctx.sel, ctx);
            if (violations.length === 0) break;
            var first = violations[0];
            var target = chooseTarget(first, ctx);
            if (!target) break;
            var before = describePicks(ctx.sel[target]);
            var beforeAff = axisAffinity(target, ctx);
            ctx.inRepair = true;
            redrawAxis(target, ctx);
            ctx.inRepair = false;
            syncAnchorCombat(ctx);
            syncAnchorSpace(ctx);
            var after = describePicks(ctx.sel[target]);
            if (after !== before) {
                trace.fixes.push({
                    round: rounds + 1,
                    kind: first.kind,
                    tags: first.tags || [],
                    detail: first.detail,
                    target: target,
                    targetLabel: ctx.axisMap[target].label,
                    from: before,
                    to: after,
                    affinityBefore: beforeAff
                });
            }
            if (first.kind === 'tag-exclusion') {
                var pairKey = first.tags.slice().sort().join('×');
                if (trace.exclusionHits.indexOf(pairKey) === -1) trace.exclusionHits.push(pairKey);
            }
            rounds++;
            trace.rounds = rounds;
            ctx.counters.repaired = trace.fixes.length;
        }
        trace.rounds = rounds;
        trace.repairedAfterDraw = trace.fixes.length;
        return checkAll(ctx.sel, ctx);
    }

    // ---------------------------------------------------------------------
    // 生成上下文
    // ---------------------------------------------------------------------
    function buildContext(opts) {
        var axes = opts.axes || GIG.axes || [];
        var data = opts.data || GIG.data || {};
        var axisMap = {};
        axes.forEach(function (axis) { axisMap[axis.key] = axis; });
        var enabledKeys = opts.enabledKeys || null;
        var activeAxes = axes.filter(function (axis) {
            if (enabledKeys && enabledKeys.has && !enabledKeys.has(axis.key)) return false;
            if (enabledKeys && Array.isArray(enabledKeys) && enabledKeys.indexOf(axis.key) === -1) return false;
            return (data[axis.key] || []).length > 0;
        });
        var order = DRAW_ORDER.filter(function (key) {
            return activeAxes.some(function (axis) { return axis.key === key; });
        });
        activeAxes.forEach(function (axis) {
            if (order.indexOf(axis.key) === -1) order.push(axis.key);
        });
        var exclusions = expandExclusions(opts.exclusions || GIG.tagExclusions || []);
        var poolTags = {};
        var upcoming = {};
        activeAxes.forEach(function (axis) {
            var tags = {};
            (data[axis.key] || []).forEach(function (item) { addTagCounts(tags, item.tags); });
            poolTags[axis.key] = tags;
            addTagCounts(upcoming, Object.keys(tags).reduce(function (list, tag) {
                for (var i = 0; i < tags[tag]; i++) list.push(tag);
                return list;
            }, []));
        });
        return {
            axes: axes,
            activeAxes: activeAxes,
            axisMap: axisMap,
            data: data,
            order: order,
            lockedKeys: opts.lockedKeys || new Set(),
            exclusions: exclusions,
            conflictMap: buildConflictMap(exclusions),
            poolTags: poolTags,
            upcoming: upcoming,
            usedTags: {},
            usedBans: {},
            usedCombat: {},
            anchorCombat: {},
            usedSpace: {},
            anchorSpace: {},
            anchorSpaceForm: {},
            currentAxisKey: null,
            pending: {},
            counters: { prevented: 0, combatMismatch: 0, spaceMismatch: 0, degraded: 0, relaxedHardCompat: 0, repaired: 0, degradedByAxis: {} },
            rand: opts.rand || Math.random,
            sel: {},
            trace: null
        };
    }

    function copyLocked(ctx, prevSel) {
        if (!prevSel) return;
        ctx.lockedKeys.forEach(function (key) {
            var value = prevSel[key];
            if (!value) return;
            if (!ctx.axisMap[key]) return;
            if (!(ctx.data[key] || []).length) return;
            ctx.sel[key] = Array.isArray(value) ? value.slice() : [value];
            ctx.sel[key].forEach(function (item) {
                mergeTags(ctx.usedTags, item && item.tags);
                mergeTags(ctx.usedBans, item && item.bans);
                mergeTags(ctx.usedCombat, item && item.combat);
                mergeTags(ctx.usedSpace, item && item.space);
            });
        });
    }

    function dropPoolFromUpcoming(ctx, key) {
        var tags = ctx.poolTags[key] || {};
        Object.keys(tags).forEach(function (tag) {
            if (!ctx.upcoming[tag]) return;
            ctx.upcoming[tag] -= tags[tag];
            if (ctx.upcoming[tag] < 0) ctx.upcoming[tag] = 0;
        });
    }

    function drawAll(ctx) {
        ctx.order.forEach(function (key) {
            // 已锁定的轴不重抽，但它的词条已经在 copyLocked 里计入已用标记
            dropPoolFromUpcoming(ctx, key);
            if (ctx.sel[key] && ctx.sel[key].length) return;
            var axis = ctx.axisMap[key];
            var before = ctx.counters.degraded;
            var picks = drawAxis(axis, ctx);
            var degraded = ctx.counters.degraded - before;
            if (degraded > 0) {
                ctx.counters.degradedByAxis[key] = (ctx.counters.degradedByAxis[key] || 0) + degraded;
            }
            if (picks.length) ctx.sel[key] = picks;
            // 主类型刚落定就同步 combat 与 space 锚点，单抽与双抽都要覆盖
            if (key === 'genre') {
                syncAnchorCombat(ctx);
                syncAnchorSpace(ctx);
            }
            // 空间形态落定后，空间锚点改由它的 space 属性决定
            if (key === 'spaceform') syncAnchorSpace(ctx);
        });
    }

    function attemptGenerate(opts, prevSel) {
        var ctx = buildContext(opts);
        var trace = {
            fixes: [],
            exclusionHits: [],
            rounds: 0,
            retries: 0,
            preventedByFilter: 0,
            combatMismatchFiltered: 0,
            spaceMismatchFiltered: 0,
            relaxedHardCompat: 0,
            repairedAfterDraw: 0,
            degradedPicks: 0,
            residual: [],
            ok: true,
            interlock: null,
            affinity: {},
            avgAffinity: 0,
            picks: {},
            axes: ctx.order.slice()
        };
        copyLocked(ctx, prevSel);
        syncAnchorCombat(ctx);
        syncAnchorSpace(ctx);
        drawAll(ctx);

        trace.residual = runRepair(ctx, trace);
        trace.ok = trace.residual.length === 0;

        if (ctx.sel.genre && ctx.sel.genre.length >= 2) {
            trace.interlock = decideInterlock(ctx.sel.genre[0], ctx.sel.genre[1]);
        }

        trace.affinity = affinityMap(ctx);
        trace.avgAffinity = avgAffinity(trace.affinity);
        trace.preventedByFilter = ctx.counters.prevented;
        trace.combatMismatchFiltered = ctx.counters.combatMismatch;
        trace.spaceMismatchFiltered = ctx.counters.spaceMismatch;
        trace.relaxedHardCompat = ctx.counters.relaxedHardCompat;
        trace.degradedPicks = ctx.counters.degraded;
        trace.degradedByAxis = ctx.counters.degradedByAxis;
        Object.keys(ctx.sel).forEach(function (key) {
            trace.picks[key] = (ctx.sel[key] || []).length;
        });

        return { sel: ctx.sel, trace: trace };
    }

    // 生成入口。lockedKeys 里的轴保持 prevSel 的原值，其余重抽。
    function generate(opts) {
        opts = opts || {};
        var prevSel = opts.prevSel || null;
        var best = null;
        var bestScore = Infinity;

        for (var retry = 0; retry < MAX_OUTER_RETRIES; retry++) {
            var result = attemptGenerate(opts, prevSel);
            result.trace.retries = retry;
            if (result.trace.ok) return result;

            if (result.trace.residual.length < bestScore) {
                bestScore = result.trace.residual.length;
                best = result;
            }

            // 残留违规全部只能动已锁定的轴，重试也不会变好
            var allLocked = result.trace.residual.every(function (v) {
                return (v.axes || []).every(function (key) {
                    return opts.lockedKeys && opts.lockedKeys.has && opts.lockedKeys.has(key);
                });
            });
            if (allLocked) break;
        }
        return best;
    }

    // 单轴重抽：只换这一条轴，其余保持，随后走同一套修复流程
    function rerollAxis(opts) {
        opts = opts || {};
        var ctx = buildContext(opts);
        var prevSel = opts.prevSel || {};
        Object.keys(prevSel).forEach(function (key) {
            var value = prevSel[key];
            if (!ctx.axisMap[key]) return;
            if (!(ctx.data[key] || []).length) return;
            ctx.sel[key] = Array.isArray(value) ? value.slice() : [value];
        });
        var key = opts.key;
        if (!key || !ctx.axisMap[key]) return null;
        if (ctx.order.indexOf(key) === -1) return null;
        if (opts.lockedKeys && opts.lockedKeys.has && opts.lockedKeys.has(key)) return null;
        // 锚点先于重抽同步：redrawAxis 里的 chooseOne 读主类型锚点，此时 ctx.sel 还是重抽前的选区。
        // 重抽之后再同步会让这一次重抽按空锚点退化到全部已选的并集过滤。
        syncAnchorCombat(ctx);
        syncAnchorSpace(ctx);
        if (ctx.sel[key]) redrawAxis(key, ctx);
        syncAnchorCombat(ctx);
        syncAnchorSpace(ctx);
        // 空间形态换了，按旧形态抽出的机制、关卡、操控要跟着复核；其余轴不受影响。
        if (key === 'spaceform') reconcileSpaceformAxes(ctx);

        var trace = {
            fixes: [], exclusionHits: [], rounds: 0, retries: 0,
            preventedByFilter: 0, combatMismatchFiltered: 0, spaceMismatchFiltered: 0, relaxedHardCompat: 0, repairedAfterDraw: 0, degradedPicks: 0,
            residual: [], ok: true, interlock: null, affinity: {}, avgAffinity: 0, picks: {},
            axes: ctx.order.slice(), rerolled: key
        };
        trace.residual = runRepair(ctx, trace);
        trace.ok = trace.residual.length === 0;
        if (ctx.sel.genre && ctx.sel.genre.length >= 2) {
            trace.interlock = decideInterlock(ctx.sel.genre[0], ctx.sel.genre[1]);
        }
        trace.affinity = affinityMap(ctx);
        trace.avgAffinity = avgAffinity(trace.affinity);
        trace.preventedByFilter = ctx.counters.prevented;
        trace.combatMismatchFiltered = ctx.counters.combatMismatch;
        trace.spaceMismatchFiltered = ctx.counters.spaceMismatch;
        trace.relaxedHardCompat = ctx.counters.relaxedHardCompat;
        trace.degradedPicks = ctx.counters.degraded;
        trace.degradedByAxis = ctx.counters.degradedByAxis;
        Object.keys(ctx.sel).forEach(function (k) {
            trace.picks[k] = (ctx.sel[k] || []).length;
        });
        return { sel: ctx.sel, trace: trace };
    }

    GIG.engine = {
        VERSION: '2.0.0',
        MAX_REPAIR_ROUNDS: MAX_REPAIR_ROUNDS,
        MAX_OUTER_RETRIES: MAX_OUTER_RETRIES,
        DRAW_ORDER: DRAW_ORDER,
        REF_TABLE: REF_TABLE,
        affinity: affinity,
        crossAffinity: crossAffinity,
        getCrossRefs: getCrossRefs,
        pickWeighted: pickWeighted,
        decideInterlock: decideInterlock,
        buildConflictMap: buildConflictMap,
        expandExclusions: expandExclusions,
        familyExclusionPairs: familyExclusionPairs,
        checkConflicts: function (sel, opts) {
            var ctx = buildContext(opts || {});
            ctx.sel = sel || {};
            return checkAll(ctx.sel, ctx);
        },
        generate: generate,
        rerollAxis: rerollAxis
    };
})();
