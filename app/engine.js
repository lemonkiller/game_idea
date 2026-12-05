// 抽取引擎：等权抽取、多抽、冲突检查、锁感知修复、退化记账。
// 各轴独立抽取，轴之间不做加权、不做硬兼容过滤；只保留标记互斥、词条自带的 bans 与 requires。
// 契约见 docs/schema.md。挂 window.GIG.engine。
window.GIG = window.GIG || {};

(function () {
    var GIG = window.GIG;

    var MAX_REPAIR_ROUNDS = 40;
    var MAX_OUTER_RETRIES = 20;

    // ---------------------------------------------------------------------
    // 基础工具
    // ---------------------------------------------------------------------
    // 等权抽取：候选默认权重相同，weightFactor 只在结构依赖与补供给上微调
    function pickWeighted(pool, excludeNames, rand, weightFactor) {
        if (!Array.isArray(pool) || pool.length === 0) return null;
        var excluded = excludeNames || [];
        var available = pool.filter(function (item) {
            return excluded.indexOf(item.name) === -1;
        });
        if (available.length === 0) return null;

        var weights = available.map(function (item) {
            var w = 1;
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

    // 抽取顺序按硬度从硬到软，覆盖全部二十九条轴。顺序只影响已用标记的传播方向，不影响各轴的独立性。
    var DRAW_ORDER = [
        'platform', 'input', 'players', 'limit', 'time', 'spaceform', 'domain',
        'era', 'subject', 'avatar', 'mechanic', 'opposition', 'stakes', 'goal',
        'stages', 'loop', 'level', 'control', 'curve', 'storydelivery', 'hook',
        'cast', 'view', 'tone', 'art', 'audio', 'business', 'fun', 'audience'
    ];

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
        Object.keys(ctx.sel).forEach(function (axisKey) {
            (ctx.sel[axisKey] || []).forEach(function (item) {
                if (!item) return;
                if (axisKey === key && keepNames.indexOf(item.name) === -1) return;
                mergeTags(used, item.tags);
                mergeTags(ctx.usedBans, item.bans);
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

    function filterPool(pool, excludeNames, usedTags, usedBans, conflictMap) {
        var ok = [];
        var prevented = 0;
        for (var i = 0; i < pool.length; i++) {
            var item = pool[i];
            if (excludeNames.indexOf(item.name) !== -1) continue;
            if (conflictsWithTags(item.tags, usedTags, conflictMap)
                || tagsHitBans(item.tags, usedBans)
                || tagsHitBans(item.bans, usedTags)) {
                prevented++;
                continue;
            }
            ok.push(item);
        }
        return { ok: ok, prevented: prevented };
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
    // 过滤后为空时退化到冲突最少的候选并记账。
    // 候选之间等权，唯一的权重来源是结构依赖的软降权与补供给的加倍。
    function chooseOne(pool, excludeNames, ctx) {
        if (!pool || pool.length === 0) return null;
        var excluded = excludeNames || [];
        var filtered = filterPool(pool, excluded, ctx.usedTags, ctx.usedBans, ctx.conflictMap);
        ctx.counters.prevented += filtered.prevented;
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
            pick = pickWeighted(filtered.ok, [], ctx.rand, factor);
        } else {
            // 退化：在整池里取与已用标记冲突对数最少的候选，等权抽取，并记一次退化
            var best = [];
            var bestN = Infinity;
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
            }
            pick = pickWeighted(best, [], ctx.rand);
            if (pick) ctx.counters.degraded++;
        }
        if (pick) {
            mergeTags(ctx.usedTags, pick.tags);
            mergeTags(ctx.usedBans, pick.bans);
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

    // 创作限制抽两条时不许同组：第二条起先剔掉已抽组，剔空则回退原池并记一次退化
    function narrowByGroup(pool, picks, counters) {
        if (!picks || picks.length === 0) return pool;
        var used = {};
        picks.forEach(function (picked) {
            if (picked && picked.group) used[picked.group] = true;
        });
        var narrowed = pool.filter(function (candidate) { return !used[candidate.group]; });
        if (narrowed.length === 0) {
            counters.degraded++;
            return pool;
        }
        return narrowed;
    }

    function drawAxis(axis, ctx) {
        var key = axis.key;
        var pool = ctx.data[key] || [];
        if (pool.length === 0) return [];

        // 机制至少一条核心机制
        if (key === 'mechanic') {
            var n = pickCount(axis, pool.length, ctx.rand);
            if (n === 0) return [];
            var result = [];
            var corePool = pool.filter(function (item) { return item.weight === 'core'; });
            var first = chooseOne(corePool.length > 0 ? corePool : pool, [], ctx);
            if (first) result.push(first);
            for (var i = 1; i < n; i++) {
                var next = chooseOne(pool, namesOf(result), ctx);
                if (!next) break;
                result.push(next);
            }
            return result;
        }

        var want = pickCount(axis, pool.length, ctx.rand);
        var picks = [];
        for (var j = 0; j < want; j++) {
            var candidatePool = axis.key === 'limit' ? narrowByGroup(pool, picks, ctx.counters) : pool;
            var item = chooseOne(candidatePool, namesOf(picks), ctx);
            if (!item) break;
            picks.push(item);
        }
        return picks;
    }

    // 重抽某轴：先按当前选区重建已用标记，再走同一套过滤抽取
    function redrawAxis(key, ctx) {
        var axis = ctx.axisMap[key];
        if (!axis) return;
        var pool = ctx.data[key] || [];
        if (pool.length === 0) return;
        var old = ctx.sel[key] || [];

        if (key === 'mechanic' && old.length > 0) {
            var keepPicks = old.slice(1);
            ctx.usedTags = usedTagsForRedraw(ctx, key, namesOf(keepPicks));
            var newPick = chooseOne(pool, namesOf(old), ctx);
            if (!newPick) return;
            var nextPicks = [newPick].concat(keepPicks);
            var hasCore = nextPicks.some(function (item) { return item.weight === 'core'; });
            if (!hasCore) {
                var cores = pool.filter(function (item) {
                    return item.weight === 'core' && nextPicks.every(function (p) { return p.name !== item.name; });
                });
                var corePick = chooseOne(cores, [], ctx);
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
            var candidatePool = key === 'limit' ? narrowByGroup(pool, picks, ctx.counters) : pool;
            var item = chooseOne(candidatePool, oldNames.concat(namesOf(picks)), ctx);
            if (!item) item = chooseOne(candidatePool, namesOf(picks), ctx);
            if (!item) break;
            picks.push(item);
        }
        if (picks.length === 0) return;
        ctx.sel[key] = picks;
    }

    // ---------------------------------------------------------------------
    // 修复：取第一条违规，在涉及的轴里挑未锁定的第一条轴重抽
    // ---------------------------------------------------------------------
    function chooseTarget(violation, ctx) {
        var candidates = (violation.axes || []).filter(function (key) {
            return ctx.axisMap[key] &&
                !(ctx.lockedKeys && ctx.lockedKeys.has && ctx.lockedKeys.has(key)) &&
                (ctx.data[key] || []).length > 0;
        });
        if (candidates.length === 0) return null;
        return candidates[0];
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
            ctx.inRepair = true;
            redrawAxis(target, ctx);
            ctx.inRepair = false;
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
                    to: after
                });
            }
            rounds++;
        }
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
            pending: {},
            counters: { prevented: 0, degraded: 0, degradedByAxis: {} },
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
        });
    }

    function attemptGenerate(opts, prevSel) {
        var ctx = buildContext(opts);
        var trace = {
            residual: [],
            ok: true,
            fixes: [],
            retries: 0,
            degradedPicks: 0,
            degradedByAxis: {},
            preventedByFilter: 0,
            picks: {}
        };
        copyLocked(ctx, prevSel);
        drawAll(ctx);

        trace.residual = runRepair(ctx, trace);
        trace.ok = trace.residual.length === 0;

        trace.preventedByFilter = ctx.counters.prevented;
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
        if (ctx.sel[key]) redrawAxis(key, ctx);

        var trace = {
            residual: [],
            ok: true,
            fixes: [],
            retries: 0,
            degradedPicks: 0,
            degradedByAxis: {},
            preventedByFilter: 0,
            picks: {}
        };
        trace.residual = runRepair(ctx, trace);
        trace.ok = trace.residual.length === 0;
        trace.preventedByFilter = ctx.counters.prevented;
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
        pickWeighted: pickWeighted,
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
