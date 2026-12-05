// 抽取引擎：六卡顺序抽取、按组过滤、词条名引用的双向 bans 过滤、单卡重抽、退化记账。
// 各轴独立抽取，轴之间不做加权；唯一的跨卡约束是词条自带的 bans，requires 只做软降权。
// 契约见 docs/schema.md。挂 window.GIG.engine。
window.GIG = window.GIG || {};

(function () {
    var GIG = window.GIG;

    var MAX_REPAIR_ROUNDS = 40;
    var MAX_OUTER_RETRIES = 20;

    // 抽取顺序的兜底值，与 data/axes.js 的 DRAW_ORDER 一致；运行时优先取 opts.drawOrder 与 GIG.drawOrder。
    var DRAW_ORDER = ['world', 'mechanic', 'twist', 'goal', 'failure', 'style'];

    // ---------------------------------------------------------------------
    // 基础工具
    // ---------------------------------------------------------------------
    // 等权抽取：候选默认权重相同，weightFactor 只在结构依赖上微调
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

    function mergeTags(target, tags) {
        (tags || []).forEach(function (tag) { target[tag] = true; });
    }

    function namesOf(items) {
        return (items || []).map(function (item) { return item && item.name; });
    }

    // bans 引用写法：轴 key/词条 name。词条自身也用它算引用。
    function refOf(axisKey, item) {
        return axisKey + '/' + (item && item.name ? item.name : '');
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

    // 终局校验：任一条的 bans 引用命中另一条已选词条的引用即违规，一侧写、反向也算
    function checkBans(entries) {
        var violations = [];
        var byRef = {};
        entries.forEach(function (entry) { byRef[refOf(entry.axis, entry.item)] = entry; });
        var seen = {};
        entries.forEach(function (source) {
            var bans = source.item.bans || [];
            bans.forEach(function (ref) {
                var target = byRef[ref];
                if (!target || target === source) return;
                var key = [refOf(source.axis, source.item), ref].sort().join('|');
                if (seen[key]) return;
                seen[key] = true;
                var axes = [source.axis];
                if (axes.indexOf(target.axis) === -1) axes.push(target.axis);
                violations.push({
                    kind: 'bans',
                    ref: ref,
                    axes: axes,
                    detail: '「' + source.item.name + '」排斥「' + target.item.name + '」'
                });
            });
        });
        return violations;
    }

    // requires 保留字段能力：引用标记，缺供给时记违规。新库一律空数组，本检查不触发。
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
        return checkBans(entries).concat(checkRequires(entries));
    }

    // ---------------------------------------------------------------------
    // 候选过滤：候选的 bans 命中已选词条的引用，或已选词条的 bans 命中候选的引用，都剔除
    // ---------------------------------------------------------------------
    // 返回命中次数，零表示可以入池。命中次数用于退化时取最少的候选。
    function bannedHits(candidate, axisKey, selectedRefs, forbiddenRefs) {
        var hits = forbiddenRefs[refOf(axisKey, candidate)] ? 1 : 0;
        var bans = candidate.bans || [];
        for (var i = 0; i < bans.length; i++) {
            if (selectedRefs[bans[i]]) hits++;
        }
        return hits;
    }

    function filterPool(pool, excludeNames, axisKey, ctx) {
        var ok = [];
        var blocked = [];
        var prevented = 0;
        for (var i = 0; i < pool.length; i++) {
            var item = pool[i];
            if (excludeNames.indexOf(item.name) !== -1) continue;
            var hits = bannedHits(item, axisKey, ctx.selectedRefs, ctx.forbiddenRefs);
            if (hits > 0) {
                prevented++;
                blocked.push({ item: item, hits: hits });
                continue;
            }
            ok.push(item);
        }
        return { ok: ok, blocked: blocked, prevented: prevented };
    }

    // 结构性依赖：本词条需要其他词条提供的标记，缺依赖只软降权，不淘汰
    function missingRequires(item, usedTags) {
        var requires = item && item.requires ? item.requires : [];
        var miss = [];
        for (var i = 0; i < requires.length; i++) {
            if (!usedTags[requires[i]]) miss.push(requires[i]);
        }
        return miss;
    }

    function requireFactor(item, ctx) {
        if (missingRequires(item, ctx.usedTags).length === 0) return 1;
        return ctx.inRepair ? 0.5 : 0.25;
    }

    function settlePick(item, axisKey, ctx) {
        ctx.selectedRefs[refOf(axisKey, item)] = true;
        (item.bans || []).forEach(function (ref) { ctx.forbiddenRefs[ref] = true; });
        mergeTags(ctx.usedTags, item.tags);
    }

    // 抽一条：先按已禁引用过滤，再在剩余候选里等权抽取；
    // 过滤后为空时退化到被禁引用最少的候选并记账。
    function chooseOne(pool, excludeNames, axisKey, ctx) {
        if (!pool || pool.length === 0) return null;
        var filtered = filterPool(pool, excludeNames || [], axisKey, ctx);
        ctx.counters.prevented += filtered.prevented;

        var pick = null;
        if (filtered.ok.length > 0) {
            pick = pickWeighted(filtered.ok, [], ctx.rand, function (item) {
                return requireFactor(item, ctx);
            });
        } else {
            // 退化：取被禁引用最少的候选，等权抽取，并记一次退化
            var best = [];
            var bestN = Infinity;
            filtered.blocked.forEach(function (row) {
                if (row.hits < bestN) {
                    bestN = row.hits;
                    best = [row.item];
                } else if (row.hits === bestN) {
                    best.push(row.item);
                }
            });
            pick = pickWeighted(best, [], ctx.rand);
            if (pick) ctx.counters.degraded++;
        }

        if (pick) settlePick(pick, axisKey, ctx);
        return pick;
    }

    // ---------------------------------------------------------------------
    // 单轴抽取
    // ---------------------------------------------------------------------
    // 组内抽第二条起先剔掉已抽的 name，剔空则回退原池并记一次退化
    function narrowByName(pool, picks, counters) {
        if (!picks || picks.length === 0) return pool;
        var used = {};
        picks.forEach(function (picked) {
            if (picked && picked.name) used[picked.name] = true;
        });
        var narrowed = pool.filter(function (candidate) { return !used[candidate.name]; });
        if (narrowed.length === 0) {
            counters.degraded++;
            return pool;
        }
        return narrowed;
    }

    // 本轴在 data 里有词条的组，按轴声明的顺序返回；没有 groups 时返回空数组，走兼容路径
    function activeGroups(axis, pool) {
        var groups = Array.isArray(axis.groups) ? axis.groups : [];
        var out = [];
        groups.forEach(function (group) {
            var items = pool.filter(function (item) { return item.group === group.id; });
            if (items.length > 0) out.push({ group: group, items: items });
        });
        return out;
    }

    // 单条抽取：先避开 avoidNames，避不开再放宽，重抽时用它保证尽量换一条
    function chooseAvoiding(candidates, avoidNames, pickedNames, axisKey, ctx) {
        var item = null;
        if (avoidNames.length > 0) item = chooseOne(candidates, avoidNames.concat(pickedNames), axisKey, ctx);
        if (!item) item = chooseOne(candidates, pickedNames, axisKey, ctx);
        return item;
    }

    // 按组抽取一条轴：组按声明顺序逐个处理，组内抽 picks 条且 name 不重复，结果按组顺序排列。
    // avoidNames 用于重抽，尽量避开旧词条；legacyCount 只在轴没有任何可用组时决定条数。
    function drawFromPool(axis, pool, ctx, avoidNames, legacyCount) {
        var groups = activeGroups(axis, pool);
        var result = [];
        if (groups.length === 0) {
            var want = legacyCount > 0 ? Math.min(legacyCount, pool.length) : Math.max(1, axis.minPicks || 1);
            for (var j = 0; j < want; j++) {
                var flat = chooseAvoiding(pool, avoidNames, namesOf(result), axis.key, ctx);
                if (!flat) break;
                result.push(flat);
            }
            return result;
        }
        groups.forEach(function (entry) {
            var n = Math.min(Math.max(1, entry.group.picks || 1), entry.items.length);
            var groupPicks = [];
            for (var i = 0; i < n; i++) {
                var candidates = narrowByName(entry.items, groupPicks, ctx.counters);
                var item = chooseAvoiding(candidates, avoidNames, namesOf(groupPicks), axis.key, ctx);
                if (!item) break;
                groupPicks.push(item);
            }
            groupPicks.forEach(function (item) { result.push(item); });
        });
        return result;
    }

    // ---------------------------------------------------------------------
    // 生成上下文
    // ---------------------------------------------------------------------
    function buildContext(opts) {
        opts = opts || {};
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
        var baseOrder = opts.drawOrder || GIG.drawOrder || DRAW_ORDER;
        var order = baseOrder.filter(function (key) {
            return activeAxes.some(function (axis) { return axis.key === key; });
        });
        activeAxes.forEach(function (axis) {
            if (order.indexOf(axis.key) === -1) order.push(axis.key);
        });
        return {
            axes: axes,
            activeAxes: activeAxes,
            axisMap: axisMap,
            data: data,
            order: order,
            lockedKeys: opts.lockedKeys || new Set(),
            // 标记互斥表已从契约移除，exclusions 保留入参只为旧调用不报错
            exclusions: opts.exclusions || [],
            selectedRefs: {},
            forbiddenRefs: {},
            usedTags: {},
            inRepair: false,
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
                if (!item) return;
                ctx.selectedRefs[refOf(key, item)] = true;
                (item.bans || []).forEach(function (ref) { ctx.forbiddenRefs[ref] = true; });
                mergeTags(ctx.usedTags, item.tags);
            });
        });
    }

    function drawAxis(axis, ctx) {
        var pool = ctx.data[axis.key] || [];
        if (pool.length === 0) return [];
        return drawFromPool(axis, pool, ctx, [], 0);
    }

    // 为某轴重抽时按其余已选词条重建引用表：跳过该轴，其余卡不受影响
    function rebuildRefTables(ctx, skipKey) {
        ctx.selectedRefs = {};
        ctx.forbiddenRefs = {};
        ctx.usedTags = {};
        Object.keys(ctx.sel).forEach(function (axisKey) {
            if (axisKey === skipKey) return;
            (ctx.sel[axisKey] || []).forEach(function (item) {
                if (!item) return;
                ctx.selectedRefs[refOf(axisKey, item)] = true;
                (item.bans || []).forEach(function (ref) { ctx.forbiddenRefs[ref] = true; });
                mergeTags(ctx.usedTags, item.tags);
            });
        });
    }

    // 重抽某轴：先按其余已选词条重建已禁集合，再按组重建本轴，尽量避开旧词条
    function redrawAxis(key, ctx) {
        var axis = ctx.axisMap[key];
        if (!axis) return;
        var pool = ctx.data[key] || [];
        if (pool.length === 0) return;
        var old = ctx.sel[key] || [];

        rebuildRefTables(ctx, key);
        var picks = drawFromPool(axis, pool, ctx, namesOf(old), Math.max(1, old.length));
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
                    ref: first.ref || '',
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

    function drawAll(ctx) {
        ctx.order.forEach(function (key) {
            // 已锁定的轴不重抽，但它的词条已经在 copyLocked 里计入引用表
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

    // 每轴每组的抽中条数：按轴声明的组统计，未声明组的词条记在 '' 下
    function tallyPicks(ctx, trace) {
        trace.picks = {};
        trace.picksByGroup = {};
        Object.keys(ctx.sel).forEach(function (key) {
            var list = ctx.sel[key] || [];
            trace.picks[key] = list.length;
            var byGroup = {};
            var axis = ctx.axisMap[key];
            ((axis && axis.groups) || []).forEach(function (group) { byGroup[group.id] = 0; });
            list.forEach(function (item) {
                var id = item && item.group ? item.group : '';
                byGroup[id] = (byGroup[id] || 0) + 1;
            });
            trace.picksByGroup[key] = byGroup;
        });
    }

    function emptyTrace() {
        return {
            residual: [],
            ok: true,
            fixes: [],
            retries: 0,
            degradedPicks: 0,
            degradedByAxis: {},
            preventedByFilter: 0,
            picks: {},
            picksByGroup: {}
        };
    }

    function attemptGenerate(opts, prevSel) {
        var ctx = buildContext(opts);
        var trace = emptyTrace();
        copyLocked(ctx, prevSel);
        drawAll(ctx);

        trace.residual = runRepair(ctx, trace);
        trace.ok = trace.residual.length === 0;

        trace.preventedByFilter = ctx.counters.prevented;
        trace.degradedPicks = ctx.counters.degraded;
        trace.degradedByAxis = ctx.counters.degradedByAxis;
        tallyPicks(ctx, trace);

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

        var trace = emptyTrace();
        trace.residual = runRepair(ctx, trace);
        trace.ok = trace.residual.length === 0;
        trace.preventedByFilter = ctx.counters.prevented;
        trace.degradedPicks = ctx.counters.degraded;
        trace.degradedByAxis = ctx.counters.degradedByAxis;
        tallyPicks(ctx, trace);
        return { sel: ctx.sel, trace: trace };
    }

    // ---------------------------------------------------------------------
    // 兼容导出：标记族与互斥表已从契约移除，以下函数保留只为旧调用不报错
    // ---------------------------------------------------------------------
    function familyExclusionPairs() {
        return [];
    }

    function expandExclusions(exclusions) {
        var list = exclusions || [];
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

    function buildConflictMap(exclusions) {
        var map = {};
        expandExclusions(exclusions).forEach(function (pair) {
            (map[pair[0]] = map[pair[0]] || {})[pair[1]] = true;
            (map[pair[1]] = map[pair[1]] || {})[pair[0]] = true;
        });
        return map;
    }

    GIG.engine = {
        VERSION: '3.0.0',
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
