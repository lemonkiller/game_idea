// 词库与引擎自检。用法：
//   node tools/verify.js          校验真实词库并跑十万次生成
//   node tools/verify.js --stub   用内置最小样例数据跑通全流程
//   node tools/verify.js --runs N 改生成次数
// 退出码 0 表示全部通过。
'use strict';

var fs = require('fs');
var path = require('path');

var ROOT = path.resolve(__dirname, '..');
var argv = process.argv.slice(2);
var STUB = argv.indexOf('--stub') !== -1;
var RUNS = 100000;
var runsIndex = argv.indexOf('--runs');
if (runsIndex !== -1 && argv[runsIndex + 1]) {
    var parsed = parseInt(argv[runsIndex + 1], 10);
    if (parsed > 0) RUNS = parsed;
}

var problems = [];
var warnings = [];

function fail(message) {
    problems.push(message);
}

function warn(message) {
    warnings.push(message);
}

// ---------------------------------------------------------------------
// 装载：与浏览器一样挂在 window.GIG 上，宿主 realm 里跑，避免 vm 全局代理拖慢十万次循环
// ---------------------------------------------------------------------
function loadRuntime() {
    global.window = global.window || {};
    require(path.join(ROOT, 'data', 'axes.js'));
    require(path.join(ROOT, 'app', 'engine.js'));
    require(path.join(ROOT, 'app', 'prompt.js'));
    var GIG = global.window.GIG;
    GIG.data = GIG.data || {};
    return GIG;
}

function loadDataFile(file) {
    require(file);
}

// 可复现的伪随机，避免每次跑出不同分布
function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
        a = (a + 0x6D2B79F5) >>> 0;
        var t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function charLength(str) {
    return Array.from(String(str)).length;
}

// ---------------------------------------------------------------------
// 内置最小样例数据，每条轴 4 到 6 条
// ---------------------------------------------------------------------
var STUB_NAMES = ['样本甲一', '样本乙二', '样本丙三', '样本丁四', '样本戊五', '样本己六'];
var STUB_PLAIN = '用于自测的样例词条，说明这一条在游戏里具体要让玩家做什么';
var STUB_DESC = '自测样例描述：围绕这条词条搭建可验证的玩法段落，确认抽取、冲突检查与模板编译在缺少正式词库时仍然跑通';
var STUB_TAG_POOL = ['epic', 'tactical', 'fast', 'grim', 'idle', 'solo', 'small', 'medium'];
var STUB_ATTRS = {
    pace: ['快', '中', '慢'],
    tone: ['严肃', '轻松', '悬疑', '温暖'],
    combat: ['战斗', '非战斗', '策略', '潜行'],
    space: ['平面2D', '立体3D', '网格', '界面'],
    scale: ['微观个体', '小队', '宏观建造', '小队']
};

function stubEntry(axis, axisIndex, i) {
    var entry = {
        // 名称带轴序号：三层校验要断言主张层不含任何 genre 词条名称，各轴同名会让这条断言失去意义
        name: STUB_NAMES[i] + axisIndex,
        plain: STUB_PLAIN,
        desc: STUB_DESC,
        pace: [STUB_ATTRS.pace[i % 3]],
        tone: [STUB_ATTRS.tone[(i + axisIndex) % 4]],
        // 样例数据统一带「策略」，保证 combat 硬兼容能通过；再用「战斗」制造两档取值
        combat: i % 2 === 0 ? ['战斗', '策略'] : ['策略'],
        space: [STUB_ATTRS.space[(i * 2 + axisIndex) % 4]],
        scale: [STUB_ATTRS.scale[(i + axisIndex * 2) % 3]],
        tags: [
            STUB_TAG_POOL[(i + axisIndex) % STUB_TAG_POOL.length],
            STUB_TAG_POOL[(i * 3 + axisIndex + 2) % STUB_TAG_POOL.length]
        ],
        requires: [],
        bans: []
    };
    if (entry.tags[0] === entry.tags[1]) entry.tags.pop();
    if (axis.groups && axis.groups.length) {
        entry.group = axis.groups[i % axis.groups.length].id;
    }
    if (axis.key === 'mechanic') {
        entry.group = axis.groups[i % axis.groups.length].id;
        entry.weight = i % 2 === 0 ? 'core' : 'support';
    }
    if (axis.key === 'loop') {
        entry.secLoop = '每一秒内完成一次瞄准与一次闪避，判定窗口固定在六帧以内';
        entry.minLoop = '每一个分钟级段落清空一片区域，回收资源并决定下一步行进方向';
        entry.hourLoop = '每一个小时级阶段解锁一层新区域，把长期目标推进一个台阶';
    }
    if (axis.key === 'genre' || axis.key === 'subject' || axis.key === 'loop') {
        entry.ref = '《样例参照》';
    }
    return entry;
}

function buildStubData(axes, rand) {
    var data = {};
    axes.forEach(function (axis, axisIndex) {
        var n = 4 + (axisIndex % 3);
        var pool = [];
        for (var i = 0; i < n; i++) pool.push(stubEntry(axis, axisIndex, i));
        data[axis.key] = pool;
    });
    return data;
}

// ---------------------------------------------------------------------
// 结构校验
// ---------------------------------------------------------------------
function checkAxisMeta(GIG) {
    var axes = GIG.axes || [];
    if (axes.length === 0) {
        fail('data/axes.js 未导出轴定义');
        return;
    }
    var keys = {};
    var layers = { play: true, world: true, look: true, limit: true };
    var colors = { blue: true, purple: true, green: true, yellow: true, red: true, cyan: true };
    axes.forEach(function (axis) {
        if (keys[axis.key]) fail('轴 key 重复：' + axis.key);
        keys[axis.key] = true;
        if (!layers[axis.layer]) fail(axis.key + ' 的 layer 非法：' + axis.layer);
        if (!colors[axis.color]) fail(axis.key + ' 的 color 非法：' + axis.color);
        if (typeof axis.minPicks !== 'number' || axis.minPicks < 1) fail(axis.key + ' 缺少 minPicks');
        if (typeof axis.maxPicks !== 'number' || axis.maxPicks < axis.minPicks) fail(axis.key + ' 的 maxPicks 非法');
        if (typeof axis.target !== 'number' || axis.target < 1) fail(axis.key + ' 缺少 target');
        if (!Array.isArray(axis.groups)) fail(axis.key + ' 缺少 groups 数组');
        if (typeof axis.defaultOn !== 'boolean') fail(axis.key + ' 缺少 defaultOn');
        if (!axis.hint) fail(axis.key + ' 缺少 hint');
    });
    ['genre', 'time', 'spaceform', 'mechanic', 'loop', 'goal', 'level', 'control', 'players', 'era', 'subject', 'hook', 'cast',
        'view', 'art', 'audio', 'tone', 'limit', 'platform', 'input', 'scope', 'business', 'fun', 'audience'
    ].forEach(function (key) {
        if (!keys[key]) fail('轴清单缺少 ' + key);
    });
    var offCount = axes.filter(function (axis) { return axis.defaultOn === false; }).length;
    if (offCount !== 2) warn('defaultOn 为 false 的轴有 ' + offCount + ' 条，契约要求 business 与 players 两条');
}

function checkTagTable(GIG) {
    var vocab = GIG.tagVocab || [];
    if (vocab.length === 0) fail('data/axes.js 未导出 tagVocab');
    var seen = {};
    var total = 0;
    vocab.forEach(function (family) {
        family.tags.forEach(function (t) {
            total++;
            if (seen[t.tag]) fail('标记词表重复：' + t.tag);
            seen[t.tag] = true;
            if (!t.label) fail('标记缺少中文名：' + t.tag);
        });
    });
    if (total === 0) fail('标记词表为空');
    var exclusions = GIG.tagExclusions || [];
    if (exclusions.length === 0) fail('data/axes.js 未导出 tagExclusions');
    exclusions.forEach(function (pair) {
        if (!Array.isArray(pair) || pair.length !== 2) {
            fail('互斥表条目格式错误：' + JSON.stringify(pair));
            return;
        }
        pair.forEach(function (tag) {
            if (!seen[tag]) fail('互斥表引用了词表外的标记：' + tag);
        });
        var reasonKey = pair.slice().sort().join('|');
        var reasons = GIG.tagExclusionReasons || {};
        if (!reasons[reasonKey]) fail('互斥对缺少理由：' + pair.join(' 与 '));
    });
    var values = GIG.attributeValues || {};
    ['pace', 'tone', 'combat', 'space', 'scale'].forEach(function (name) {
        if (!Array.isArray(values[name]) || values[name].length === 0) fail('属性允许取值表缺少 ' + name);
    });
}

// 标记归属：设备形态只由平台声明。时间结构与空间形态已成独立轴，不再用标记表达
var TAG_OWNERSHIP = {
    device: ['platform']
};

function checkTagOwnership(GIG, data) {
    var familyOf = {};
    (GIG.tagVocab || []).forEach(function (family) {
        if (!TAG_OWNERSHIP[family.id]) return;
        (family.tags || []).forEach(function (t) { familyOf[t.tag] = family.id; });
    });
    Object.keys(data).forEach(function (axisKey) {
        (data[axisKey] || []).forEach(function (entry) {
            (entry.tags || []).forEach(function (tag) {
                var family = familyOf[tag];
                if (!family) return;
                if (TAG_OWNERSHIP[family].indexOf(axisKey) === -1) {
                    fail('标记归属错误：' + axisKey + ' 轴的「' + entry.name + '」带了 ' + family +
                        ' 族标记 ' + tag + '，该族只允许出现在 ' + TAG_OWNERSHIP[family].join('、') + ' 轴');
                }
            });
        });
    });
}

function checkEntries(GIG, data) {
    var axes = GIG.axes || [];
    var groupIds = {};
    axes.forEach(function (axis) {
        groupIds[axis.key] = {};
        (axis.groups || []).forEach(function (g) { groupIds[axis.key][g.id] = true; });
    });

    axes.forEach(function (axis) {
        var pool = data[axis.key];
        if (!Array.isArray(pool)) {
            fail(axis.key + ' 未导出词条数组：轴文件存在但没有导出数据');
            return;
        }
        if (pool.length === 0) {
            fail(axis.key + ' 导出的词条数为零');
            return;
        }
        if (!STUB) {
            var need = Math.ceil(axis.target * 0.95);
            if (pool.length < need) {
                fail(axis.key + ' 条数不足：' + pool.length + '，目标 ' + axis.target + '，最低 ' + need);
            }
        } else if (pool.length < 4 || pool.length > 6) {
            fail(axis.key + ' 样例条数不在 4 到 6 之间：' + pool.length);
        }

        var names = {};
        var sameValue = {};
        ['pace', 'tone', 'combat', 'space', 'scale'].forEach(function (k) { sameValue[k] = {}; });

        pool.forEach(function (entry, index) {
            var where = axis.key + '[' + index + ']' + (entry && entry.name ? '（' + entry.name + '）' : '');
            if (!entry || typeof entry !== 'object') {
                fail(where + ' 不是对象');
                return;
            }
            if (!entry.name) {
                fail(where + ' 缺少 name');
            } else {
                if (names[entry.name]) fail(axis.key + ' 内重名：' + entry.name);
                names[entry.name] = true;
                var len = charLength(entry.name);
                if (len < 4 || len > 12) warn(where + ' 名称字数 ' + len + '，契约建议四到十二字');
            }
            if (!entry.plain) {
                fail(where + ' 缺少 plain');
            } else {
                var plainLen = charLength(entry.plain);
                if (plainLen < 20 || plainLen > 40) warn(where + ' plain 字数 ' + plainLen + '，契约建议二十到四十字');
            }
            if (!entry.desc) {
                fail(where + ' 缺少 desc');
            } else {
                var descLen = charLength(entry.desc);
                if (descLen < 30 || descLen > 60) warn(where + ' desc 字数 ' + descLen + '，契约建议三十到六十字');
            }

            if (!Array.isArray(entry.tags) || entry.tags.length === 0) warn(where + ' tags 为空，该词条不参与标记约束');
            GIG.validateTags(entry).forEach(function (p) { fail(where + ' ' + p); });
            GIG.validateAttributes(entry).forEach(function (p) { fail(where + ' ' + p); });

            ['pace', 'tone', 'combat', 'space', 'scale'].forEach(function (k) {
                var v = entry[k];
                if (Array.isArray(v)) v = v.join('/');
                if (v) sameValue[k][v] = true;
            });

            if (axis.key === 'genre' || axis.key === 'mechanic') {
                if (!entry.group) warn(where + ' 缺少 group');
                else if (!groupIds[axis.key][entry.group]) warn(where + ' group 非法：' + entry.group);
            }
            if (axis.key === 'mechanic') {
                if (entry.weight !== 'core' && entry.weight !== 'support') warn(where + ' weight 必须是 core 或 support');
            }
            if (axis.key === 'loop') {
                ['secLoop', 'minLoop', 'hourLoop'].forEach(function (k) {
                    if (!entry[k]) {
                        warn(where + ' 缺少 ' + k);
                        return;
                    }
                    var l = charLength(entry[k]);
                    if (l < 20 || l > 45) warn(where + ' ' + k + ' 字数 ' + l + '，契约建议二十到四十五字');
                });
            }
            if (!STUB && ['genre', 'subject', 'loop'].indexOf(axis.key) !== -1 && !entry.ref) {
                warn(where + ' 缺少 ref，契约要求玩法类型、题材、循环三条轴填写');
            }
        });

        if (pool.length > 1) {
            ['pace', 'tone', 'combat', 'space', 'scale'].forEach(function (k) {
                if (Object.keys(sameValue[k]).length === 1) {
                    warn(axis.key + ' 的 ' + k + ' 全轴只有一个取值，契约要求不许全轴取同一个值');
                }
            });
        }
    });

    if (!STUB) {
        axes.forEach(function (axis) {
            var pool = data[axis.key];
            if (!Array.isArray(pool)) {
                fail(axis.key + ' 未导出词条数组：轴文件存在但没有导出数据');
                return;
            }
            if (pool.length === 0) {
                fail(axis.key + ' 导出的词条数为零');
                return;
            }
            if (axis.key === 'mechanic') {
                var cores = pool.filter(function (e) { return e.weight === 'core'; }).length;
                if (cores === 0) warn('mechanic 轴没有 core 机制的词条');
            }
            if (axis.key === 'genre') {
                var byGroup = {};
                pool.forEach(function (e) { byGroup[e.group] = (byGroup[e.group] || 0) + 1; });
                (axis.groups || []).forEach(function (g) {
                    if (!byGroup[g.id]) warn('genre 分组没有词条：' + g.label);
                });
            }
            if (axis.key === 'mechanic') {
                var groups = {};
                pool.forEach(function (e) { groups[e.group] = (groups[e.group] || 0) + 1; });
                (axis.groups || []).forEach(function (g) {
                    if (!groups[g.id]) warn('mechanic 分组没有词条：' + g.label);
                });
            }
        });
    }
}

// ---------------------------------------------------------------------
// 冲突检查的三类各造一个违规，确认引擎能识别；同组检查已删，另断言不再被检出
// ---------------------------------------------------------------------
function checkConflictLayers(GIG) {
    var baseAxes = [
        { key: 'genre', label: '玩法类型', minPicks: 1, maxPicks: 2, target: 1, defaultOn: true, color: 'purple', groups: [] },
        { key: 'tone', label: '叙事基调', minPicks: 1, maxPicks: 1, target: 1, defaultOn: true, color: 'red', groups: [] }
    ];
    var engine = GIG.engine;

    function fake(name, tags, extra) {
        var item = {
            name: name, tags: tags, requires: [], bans: [],
            pace: ['中'], tone: ['严肃'], combat: ['非战斗'], space: ['平面2D'], scale: ['微观个体']
        };
        Object.keys(extra || {}).forEach(function (k) { item[k] = extra[k]; });
        return item;
    }

    var exclusionSel = {
        genre: [fake('单人样例', ['solo'])],
        players: [fake('同屏样例', ['local'])]
    };
    var exclusionHits = engine.checkConflicts(exclusionSel, { axes: baseAxes, exclusions: GIG.tagExclusions })
        .filter(function (v) { return v.kind === 'tag-exclusion'; });
    if (exclusionHits.length === 0) fail('互斥表求交未检出 solo 与 local 同时出现');

    var bansSel = {
        genre: [fake('禁令样例', ['epic'], { bans: ['grim'] })],
        tone: [fake('冷峻样例', ['grim'])]
    };
    if (engine.checkConflicts(bansSel, { axes: baseAxes, exclusions: GIG.tagExclusions })
        .filter(function (v) { return v.kind === 'bans'; }).length === 0) {
        fail('bans 求交未检出排斥标记');
    }

    var requiresSel = {
        genre: [fake('依赖样例', ['epic'], { requires: ['twitch'] })],
        tone: [fake('基调样例', ['grim'])]
    };
    if (engine.checkConflicts(requiresSel, { axes: baseAxes, exclusions: GIG.tagExclusions })
        .filter(function (v) { return v.kind === 'requires'; }).length === 0) {
        fail('requires 覆盖检查未检出缺失标记');
    }

    var groupSel = {
        genre: [
            fake('同组甲一', ['epic'], { group: 'action' }),
            fake('同组乙二', ['epic'], { group: 'action' })
        ]
    };
    var groupViolations = engine.checkConflicts(groupSel, { axes: baseAxes, exclusions: GIG.tagExclusions });
    if (groupViolations.length > 0) {
        fail('同组已放行，不应再被检出');
    }
}

// combat 硬兼容自测：与主类型 combat 无交集的候选必须在预过滤阶段被剔除
function checkCombatFilter(GIG, rand) {
    var engine = GIG.engine;
    var axes = [
        { key: 'genre', label: '玩法类型', minPicks: 1, maxPicks: 1, target: 1, defaultOn: true, color: 'purple', groups: [] },
        { key: 'loop', label: '循环与节奏结构', minPicks: 1, maxPicks: 1, target: 2, defaultOn: true, color: 'cyan', groups: [] }
    ];
    function item(name, combat) {
        return {
            name: name, tags: ['epic'], requires: [], bans: [],
            pace: ['中'], tone: ['严肃'], combat: combat, space: ['平面2D'], scale: ['微观个体']
        };
    }
    var data = {
        genre: [item('战斗样例', ['战斗'])],
        loop: [item('经营循环', ['非战斗']), item('战斗循环', ['战斗', '策略'])]
    };
    var rejected = 0;
    var wrong = 0;
    for (var i = 0; i < 200; i++) {
        var result = engine.generate({ axes: axes, data: data, exclusions: GIG.tagExclusions, rand: rand });
        if (!result || !result.trace.ok) wrong++;
        rejected += result.trace.combatMismatchFiltered;
        if (result.sel.loop[0].name !== '战斗循环') wrong++;
    }
    if (wrong > 0) fail('combat 硬兼容自测有 ' + wrong + ' 次抽到 combat 无交集的词条');
    if (rejected === 0) fail('combat 硬兼容自测没有剔除任何候选，硬兼容没有生效');
    return rejected;
}

// 约束传播与兜底修复自测：小词库里造冲突，确认过滤生效、残留为零
function checkFilterAndRepair(GIG, rand) {
    var engine = GIG.engine;
    var axes = [
        { key: 'genre', label: '玩法类型', minPicks: 1, maxPicks: 1, target: 2, defaultOn: true, color: 'purple', groups: [] },
        { key: 'players', label: '玩家构成', minPicks: 1, maxPicks: 1, target: 2, defaultOn: true, color: 'red', groups: [] }
    ];
    function item(name, tag, extra) {
        var entry = {
            name: name, tags: [tag], requires: [], bans: [],
            pace: ['中'], tone: ['严肃'], combat: ['非战斗'], space: ['平面2D'], scale: ['微观个体']
        };
        Object.keys(extra || {}).forEach(function (k) { entry[k] = extra[k]; });
        return entry;
    }
    // 互斥过滤场景：随机抽到 solo 后再抽 local 会被过滤掉
    var data = {
        genre: [item('单人样例', 'solo'), item('史诗样例', 'epic')],
        players: [item('同屏样例', 'local'), item('史诗玩家', 'epic')]
    };
    var prevented = 0;
    var repaired = 0;
    var failed = 0;
    for (var i = 0; i < 500; i++) {
        var result = engine.generate({ axes: axes, data: data, exclusions: GIG.tagExclusions, rand: rand });
        if (!result || !result.trace.ok) failed++;
        prevented += result.trace.preventedByFilter;
        repaired += result.trace.repairedAfterDraw;
    }
    if (failed > 0) fail('互斥过滤自测有 ' + failed + ' 次生成残留冲突');
    if (prevented === 0) fail('互斥过滤自测没有剔除任何候选，过滤没有生效');
    return { prevented: prevented, repaired: repaired };
}

// 兜底修复自测：依赖标记在词库里根本不存在，只能靠终局修复换掉该词条
function checkRequiresRepair(GIG, rand) {
    var engine = GIG.engine;
    var axes = [
        { key: 'genre', label: '玩法类型', minPicks: 1, maxPicks: 1, target: 2, defaultOn: true, color: 'purple', groups: [] },
        { key: 'tone', label: '叙事基调', minPicks: 1, maxPicks: 1, target: 1, defaultOn: true, color: 'red', groups: [] }
    ];
    function item(name, tag, extra) {
        var entry = {
            name: name, tags: [tag], requires: [], bans: [],
            pace: ['中'], tone: ['严肃'], combat: ['非战斗'], space: ['平面2D'], scale: ['微观个体']
        };
        Object.keys(extra || {}).forEach(function (k) { entry[k] = extra[k]; });
        return entry;
    }
    var data = {
        genre: [item('依赖样例', 'epic', { requires: ['twitch'] }), item('平实样例', 'epic')],
        tone: [item('基调样例', 'epic')]
    };
    var repaired = 0;
    var failed = 0;
    for (var i = 0; i < 1000; i++) {
        var result = engine.generate({ axes: axes, data: data, exclusions: GIG.tagExclusions, rand: rand });
        if (!result || !result.trace.ok) failed++;
        repaired += result.trace.repairedAfterDraw;
    }
    if (failed > 0) fail('依赖修复自测有 ' + failed + ' 次生成残留冲突');
    if (repaired === 0) fail('依赖修复自测没有触发终局修复，兜底路径未验证');
    return repaired;
}

// ---------------------------------------------------------------------
// 生成十万次
// ---------------------------------------------------------------------
function runGenerations(GIG, data) {
    var engine = GIG.engine;
    var axes = GIG.axes;
    var rand = mulberry32(20261204);

    var counts = {};
    axes.forEach(function (axis) {
        counts[axis.key] = {};
        (data[axis.key] || []).forEach(function (entry) { counts[axis.key][entry.name] = 0; });
    });

    var enabled = new Set(axes.map(function (axis) { return axis.key; }));
    var residual = 0;
    var exceptions = 0;
    var interlockModes = {};
    var picksTotal = 0;
    var multiGenre = 0;
    var sample = null;
    var preventedSum = 0, preventedMax = 0, preventedBuckets = [0, 0, 0, 0, 0];
    var combatSum = 0, combatMax = 0;
    var spaceSum = 0, spaceMax = 0;
    var repairedSum = 0, repairedMax = 0, repairedNonZero = 0, repairedBuckets = [0, 0, 0, 0, 0];
    var degradedTotal = 0;
    var relaxedSum = 0, relaxedMax = 0;

    for (var i = 0; i < RUNS; i++) {
        var result;
        try {
            result = engine.generate({
                axes: axes,
                data: data,
                enabledKeys: enabled,
                lockedKeys: new Set(),
                exclusions: GIG.tagExclusions,
                rand: rand
            });
        } catch (err) {
            exceptions++;
            if (exceptions === 1) fail('生成抛异常：' + err.message);
            continue;
        }
        if (!result || !result.trace.ok) {
            residual++;
            if (residual === 1 && result) {
                fail('生成出现残留冲突：' + JSON.stringify(result.trace.residual.slice(0, 2)));
            }
        }
        if (!sample) sample = result;
        var tr = result.trace;
        preventedSum += tr.preventedByFilter;
        if (tr.preventedByFilter > preventedMax) preventedMax = tr.preventedByFilter;
        combatSum += tr.combatMismatchFiltered;
        if (tr.combatMismatchFiltered > combatMax) combatMax = tr.combatMismatchFiltered;
        spaceSum += tr.spaceMismatchFiltered;
        if (tr.spaceMismatchFiltered > spaceMax) spaceMax = tr.spaceMismatchFiltered;
        if (tr.preventedByFilter === 0) preventedBuckets[0]++;
        else if (tr.preventedByFilter <= 5) preventedBuckets[1]++;
        else if (tr.preventedByFilter <= 20) preventedBuckets[2]++;
        else if (tr.preventedByFilter <= 50) preventedBuckets[3]++;
        else preventedBuckets[4]++;
        repairedSum += tr.repairedAfterDraw;
        if (tr.repairedAfterDraw > repairedMax) repairedMax = tr.repairedAfterDraw;
        if (tr.repairedAfterDraw > 0) repairedNonZero++;
        if (tr.repairedAfterDraw === 0) repairedBuckets[0]++;
        else if (tr.repairedAfterDraw === 1) repairedBuckets[1]++;
        else if (tr.repairedAfterDraw <= 3) repairedBuckets[2]++;
        else if (tr.repairedAfterDraw <= 10) repairedBuckets[3]++;
        else repairedBuckets[4]++;
        degradedTotal += tr.degradedPicks;
        var relaxed = typeof tr.relaxedHardCompat === 'number' ? tr.relaxedHardCompat : 0;
        relaxedSum += relaxed;
        if (relaxed > relaxedMax) relaxedMax = relaxed;
        if (result.trace.interlock) {
            multiGenre++;
            interlockModes[result.trace.interlock.mode] = (interlockModes[result.trace.interlock.mode] || 0) + 1;
        }
        Object.keys(result.sel).forEach(function (key) {
            (result.sel[key] || []).forEach(function (item) {
                if (counts[key] && counts[key][item.name] !== undefined) {
                    counts[key][item.name]++;
                    picksTotal++;
                }
            });
        });
    }

    if (exceptions > 0) fail('生成抛异常 ' + exceptions + ' 次');

    return {
        counts: counts,
        residual: residual,
        exceptions: exceptions,
        picksTotal: picksTotal,
        multiGenre: multiGenre,
        interlockModes: interlockModes,
        sample: sample,
        prevented: { sum: preventedSum, max: preventedMax, buckets: preventedBuckets },
        combatFiltered: { sum: combatSum, max: combatMax },
        spaceFiltered: { sum: spaceSum, max: spaceMax },
        repaired: { sum: repairedSum, max: repairedMax, nonZero: repairedNonZero, buckets: repairedBuckets },
        degradedTotal: degradedTotal,
        relaxedHardCompat: { sum: relaxedSum, max: relaxedMax }
    };
}

function printDistribution(GIG, stats) {
    console.log('');
    console.log('每轴出现次数分布（共 ' + RUNS + ' 次生成）');
    GIG.axes.forEach(function (axis) {
        var table = stats.counts[axis.key] || {};
        var names = Object.keys(table);
        if (names.length === 0) {
            console.log('  ' + axis.key + '：无词条');
            return;
        }
        var nums = names.map(function (n) { return table[n]; });
        var min = Math.min.apply(null, nums);
        var max = Math.max.apply(null, nums);
        var zero = names.filter(function (n) { return table[n] === 0; });
        var line = '  ' + axis.key + '：词条 ' + names.length + '，出现最少 ' + min + '，最多 ' + max;
        line += zero.length ? '，零次词条：' + zero.join('、') : '，零次词条：无';
        console.log(line);
    });
    console.log('  双玩法类型生成 ' + stats.multiGenre + ' 次');
    var p = stats.prevented;
    var r = stats.repaired;
    console.log('  preventedByFilter：平均 ' + (p.sum / RUNS).toFixed(2) + '，最大 ' + p.max
        + '，分布 0:' + p.buckets[0] + ' 1-5:' + p.buckets[1] + ' 6-20:' + p.buckets[2]
        + ' 21-50:' + p.buckets[3] + ' >50:' + p.buckets[4]);
    console.log('  combatMismatchFiltered：平均 ' + (stats.combatFiltered.sum / RUNS).toFixed(2)
        + '，最大 ' + stats.combatFiltered.max + '，累计 ' + stats.combatFiltered.sum);
    console.log('  spaceMismatchFiltered：平均 ' + (stats.spaceFiltered.sum / RUNS).toFixed(2)
        + '，最大 ' + stats.spaceFiltered.max + '，累计 ' + stats.spaceFiltered.sum);
    console.log('  repairedAfterDraw：平均 ' + (r.sum / RUNS).toFixed(3) + '，最大 ' + r.max
        + '，非零 ' + r.nonZero + ' 次，分布 0:' + r.buckets[0] + ' 1:' + r.buckets[1]
        + ' 2-3:' + r.buckets[2] + ' 4-10:' + r.buckets[3] + ' >10:' + r.buckets[4]);
    console.log('  退化抽取（过滤后候选为空）：' + stats.degradedTotal + ' 次');
    var rh = stats.relaxedHardCompat || { sum: 0, max: 0 };
    console.log('  放松硬兼容（退化时候选里没有通过 combat 与 space 硬兼容的）：平均 '
        + (rh.sum / RUNS).toFixed(3) + '，最大 ' + rh.max + '，累计 ' + rh.sum);
    var modes = Object.keys(stats.interlockModes);
    if (modes.length) {
        console.log('  混搭咬合方式分布：' + modes.map(function (m) {
            return m + ' ' + stats.interlockModes[m];
        }).join('，'));
    }
}

// 结构轴小节逐条核对：真实词库里每条词条各编译一次提示词，样例模式只用抽中那条
function checkSectionPool(GIG, stats, axisKey, sectionLabel) {
    var pool = (GIG.data && Array.isArray(GIG.data[axisKey]) && GIG.data[axisKey].length)
        ? GIG.data[axisKey]
        : (stats.sample.sel[axisKey] || []);
    pool.forEach(function (item) {
        var sel = {};
        Object.keys(stats.sample.sel).forEach(function (key) { sel[key] = stats.sample.sel[key]; });
        sel[axisKey] = [item];
        var doc = GIG.prompt.compile(sel, { interlock: stats.sample.trace.interlock });
        var line = '### ' + sectionLabel + '：' + item.name;
        var ch2 = doc.split(GIG.prompt.CHAPTER_TITLES[1])[1] || '';
        if (ch2.indexOf(line) === -1) {
            fail('提示词第二章缺少' + sectionLabel + '小节：' + item.name);
            return;
        }
        var body = (ch2.split(line)[1] || '').split('\n### ')[0];
        if (body.indexOf(item.desc) === -1) {
            fail('提示词第二章' + sectionLabel + '小节内容与词条不一致：' + item.name);
        }
    });
}

// ---------------------------------------------------------------------
// 提示词：第一章三层，第二章参照小节
// ---------------------------------------------------------------------
// 固定文本与 app/prompt.js 的实现逐字对齐，任何一侧改动都要同步另一侧
var RISK_STATEMENT = '以上要素由独立抽取得出。实现时若两处要求互斥，以机制与空间形态为准，删去冲突方；不要为了保住原型参照而改动已定的时间与空间。';
var REF_LAYER_NOTE = '这一层的名称只用于对照，不作为本作定义。';
var REF_LAYER_MARK = '原型参照：';
var CLAIM_AXES = ['control', 'era', 'time', 'spaceform', 'goal'];

// 全部轴启用的生成：默认启用的那套少了 business 与 players，三层校验要的是全量现场
function generateAllAxes(GIG, data, rand) {
    var enabled = new Set(GIG.axes.map(function (axis) { return axis.key; }));
    return GIG.engine.generate({
        axes: GIG.axes,
        data: data,
        enabledKeys: enabled,
        lockedKeys: new Set(),
        exclusions: GIG.tagExclusions,
        rand: rand
    });
}

// 基础校验用的单次全轴生成：样例数据偶尔终局修复后仍残留冲突，最多换五个种子取第一个可用的
function generateAllAxesOnce(GIG, data, seed) {
    for (var attempt = 0; attempt < 5; attempt++) {
        var result = generateAllAxes(GIG, data, mulberry32(seed + attempt));
        if (result && result.sel && result.trace && result.trace.ok) return result;
    }
    return null;
}

// 第一章正文：去掉章标题，截到第二章标题之前
function chapterOneBody(doc, GIG) {
    var afterFirst = doc.split(GIG.prompt.CHAPTER_TITLES[0])[1] || '';
    return afterFirst.split(GIG.prompt.CHAPTER_TITLES[1])[0] || '';
}

// 三层切分：第一个「原型参照：」之前是主张层，固定风险声明之前是参照层，固定句本身是第三层
function splitThreeLayers(ch1) {
    var claimEnd = ch1.indexOf(REF_LAYER_MARK);
    if (claimEnd === -1) return null;
    var riskAt = ch1.indexOf(RISK_STATEMENT);
    return {
        claim: ch1.slice(0, claimEnd),
        ref: riskAt === -1 ? ch1.slice(claimEnd) : ch1.slice(claimEnd, riskAt),
        risk: riskAt === -1 ? '' : RISK_STATEMENT
    };
}

// 主张层：抽中的五条轴名称必须都在场，任何一条 genre 词条名称都不许出现
function checkClaimLayer(sel, claim, genreNames, where) {
    CLAIM_AXES.forEach(function (key) {
        var item = (sel[key] || [])[0];
        if (!item) {
            fail(where + '缺少 ' + key + ' 轴，无法校验主张层');
            return;
        }
        if (claim.indexOf(item.name) === -1) fail(where + '主张层缺少 ' + key + ' 轴名称：' + item.name);
    });
    genreNames.forEach(function (name) {
        if (claim.indexOf(name) !== -1) fail(where + '主张层出现了 genre 词条名称：' + name);
    });
}

// 原型参照小节逐条核对：真实词库里每条 genre 词条各编译一次，样例模式只用抽中那几条
function checkReferenceSections(GIG, stats, data) {
    var base = stats.sample.sel;
    var pool = (!STUB && GIG.data && Array.isArray(GIG.data.genre) && GIG.data.genre.length)
        ? GIG.data.genre
        : (base.genre || []);
    // 双抽用例的来源：样例模式下抽中那条可能只有一条，退回样例词库取前两条
    var pairPool = pool.length >= 2 ? pool : ((data && data.genre) || []);
    if (pool.length === 0) {
        fail('没有可用的 genre 词条，无法校验原型参照小节');
        return;
    }
    pool.forEach(function (item) {
        var sel = {};
        Object.keys(base).forEach(function (key) { sel[key] = base[key]; });
        sel.genre = [item];
        var doc = GIG.prompt.compile(sel, { interlock: null });
        var ch2 = doc.split(GIG.prompt.CHAPTER_TITLES[1])[1] || '';
        var line = '### 原型参照：' + item.name;
        if (ch2.indexOf(line) === -1) {
            fail('提示词第二章缺少原型参照小节：' + item.name);
            return;
        }
        var body = (ch2.split(line)[1] || '').split('\n### ')[0];
        if (body.indexOf(item.desc) === -1) {
            fail('提示词第二章原型参照小节内容与词条不一致：' + item.name);
        }
    });

    // 副参照与咬合小节：从词库取前两条 genre 造一次双抽。
    // 有咬合方式时提示词只出「参照之间的咬合」，没有咬合时只出「副参照」，两种分支都要核到。
    if (pairPool.length < 2) return;
    var pairSel = {};
    Object.keys(base).forEach(function (key) { pairSel[key] = base[key]; });
    pairSel.genre = [pairPool[0], pairPool[1]];
    var interlock = GIG.engine.decideInterlock(pairPool[0], pairPool[1]);
    if (interlock) {
        var pairDoc = GIG.prompt.compile(pairSel, { interlock: interlock });
        var pairCh2 = pairDoc.split(GIG.prompt.CHAPTER_TITLES[1])[1] || '';
        if (pairCh2.indexOf('### 参照之间的咬合：' + interlock.mode) === -1) {
            fail('提示词第二章缺少参照咬合小节：' + interlock.mode);
        }
    }
    var secondaryDoc = GIG.prompt.compile(pairSel, { interlock: null });
    var secondaryCh2 = secondaryDoc.split(GIG.prompt.CHAPTER_TITLES[1])[1] || '';
    if (secondaryCh2.indexOf('### 副参照：' + pairPool[1].name) === -1) {
        fail('提示词第二章缺少副参照小节：' + pairPool[1].name);
    }
}

function checkPrompt(GIG, stats, data) {
    if (!stats.sample) {
        fail('没有可用的生成结果，无法校验提示词模板');
        return null;
    }
    // 基础校验用全部轴启用的单次生成，不用默认启用那套轴
    var all = generateAllAxesOnce(GIG, data, 20261205);
    if (!all) {
        fail('全部轴启用的单次生成不可用，无法校验提示词三层结构');
        return null;
    }
    var doc = GIG.prompt.compile(all.sel, { interlock: all.trace.interlock });
    GIG.prompt.CHAPTER_TITLES.forEach(function (title) {
        if (doc.indexOf(title) === -1) fail('提示词缺少章节：' + title);
    });

    var genreNames = (data.genre || []).map(function (item) { return item.name; });
    var ch1 = chapterOneBody(doc, GIG);
    var layers = splitThreeLayers(ch1);
    if (!layers) {
        fail('提示词第一章缺少参照层，找不到「原型参照：」');
    } else {
        checkClaimLayer(all.sel, layers.claim, genreNames, '提示词第一章');
        var primary = (all.sel.genre || [])[0];
        if (primary) {
            if (layers.ref.indexOf(primary.name) === -1) fail('提示词参照层缺少主类型名称：' + primary.name);
            if (primary.ref && layers.ref.indexOf(primary.ref) === -1) fail('提示词参照层缺少主类型 ref：' + primary.ref);
        }
        if (layers.ref.indexOf(REF_LAYER_NOTE) === -1) fail('提示词参照层缺少固定说明：' + REF_LAYER_NOTE);
        if (layers.risk.indexOf(RISK_STATEMENT) === -1) fail('提示词第一章缺少固定风险声明，或与原文不一致');
    }

    // 真实词库再跑 200 次全轴生成复核主张层两条，避免只对单个样例成立
    if (!STUB) {
        var rand = mulberry32(20261206);
        for (var i = 0; i < 200; i++) {
            var run = generateAllAxes(GIG, data, rand);
            if (!run || !run.sel || !run.trace || !run.trace.ok) {
                fail('第 ' + (i + 1) + ' 次全轴生成不可用，无法复核主张层');
                continue;
            }
            var runDoc = GIG.prompt.compile(run.sel, { interlock: run.trace.interlock });
            var runLayers = splitThreeLayers(chapterOneBody(runDoc, GIG));
            if (!runLayers) {
                fail('第 ' + (i + 1) + ' 次全轴生成的提示词第一章缺少参照层');
                continue;
            }
            checkClaimLayer(run.sel, runLayers.claim, genreNames, '第 ' + (i + 1) + ' 次全轴生成');
        }
    }

    // 操控粒度小节逐条核对：真实词库里十六条各编译一次提示词，样例模式只用抽中那条
    var controlPool = (GIG.data && Array.isArray(GIG.data.control) && GIG.data.control.length)
        ? GIG.data.control
        : (stats.sample.sel.control || []);
    controlPool.forEach(function (controlItem) {
        var sel = {};
        Object.keys(stats.sample.sel).forEach(function (key) { sel[key] = stats.sample.sel[key]; });
        sel.control = [controlItem];
        var controlDoc = GIG.prompt.compile(sel, { interlock: stats.sample.trace.interlock });
        var controlLine = '### 操控粒度：' + controlItem.name;
        var ch2 = controlDoc.split(GIG.prompt.CHAPTER_TITLES[1])[1] || '';
        if (ch2.indexOf(controlLine) === -1) {
            fail('提示词第二章缺少操控粒度小节：' + controlItem.name);
            return;
        }
        var body = (ch2.split(controlLine)[1] || '').split('\n### ')[0];
        if (body.indexOf(controlItem.desc) === -1) {
            fail('提示词第二章操控粒度小节内容与词条不一致：' + controlItem.name);
        }
    });
    checkReferenceSections(GIG, stats, data);
    checkSectionPool(GIG, stats, 'time', '时间结构');
    checkSectionPool(GIG, stats, 'spaceform', '空间形态');
    if (doc.indexOf('秒级循环') === -1) fail('提示词第二章缺少秒级循环');
    if (doc.indexOf('分钟级循环') === -1) fail('提示词第二章缺少分钟级循环');
    if (doc.indexOf('小时级循环') === -1) fail('提示词第二章缺少小时级循环');
    if (all.sel.limit && doc.indexOf('必须绕开的限制') === -1) fail('提示词第五章缺少必须绕开的限制');
    if (doc.indexOf('- [ ]') === -1) fail('提示词第六章缺少可勾选验收标准');
    var criteria = doc.split('- [ ]').length - 1;
    if (criteria < 3) fail('提示词第六章验收标准少于三条，实际 ' + criteria);
    return doc;
}

// ---------------------------------------------------------------------
// 主流程
// ---------------------------------------------------------------------
function main() {
    var started = Date.now();
    console.log('模式：' + (STUB ? '最小样例数据自测' : '真实词库') + '，生成次数：' + RUNS);

    var GIG = loadRuntime();

    checkAxisMeta(GIG);
    checkTagTable(GIG);

    var data = {};
    if (STUB) {
        data = buildStubData(GIG.axes, mulberry32(7));
    } else {
        GIG.axes.forEach(function (axis) {
            var file = path.join(ROOT, 'data', axis.key + '.js');
            if (!fs.existsSync(file)) {
                fail('缺少轴文件：data/' + axis.key + '.js（' + axis.label + '）');
                return;
            }
            loadDataFile(file);
        });
        GIG.axes.forEach(function (axis) {
            var pool = GIG.data[axis.key];
            if (Array.isArray(pool)) data[axis.key] = pool;
        });
        var loaded = Object.keys(data);
        var lacking = GIG.axes.map(function (axis) { return axis.key; }).filter(function (key) {
            return loaded.indexOf(key) === -1;
        });
        console.log('已加载轴：' + (loaded.join('、') || '无') + '（' + loaded.length + '/' + GIG.axes.length + '）');
        if (lacking.length) {
            console.log('缺失轴：' + lacking.join('、'));
            fail('轴文件缺失或文件存在但未导出词条：' + lacking.join('、'));
        }
    }

    console.log('轴数量：' + GIG.axes.length + '，词条总数：' +
        Object.keys(data).reduce(function (s, k) { return s + (data[k] || []).length; }, 0));

    checkEntries(GIG, data);
    // 样例数据的标记只用于跑通流程，不守归属；真实词库才校验
    if (!STUB) checkTagOwnership(GIG, data);
    checkConflictLayers(GIG);
    var filterStats = checkFilterAndRepair(GIG, mulberry32(31));
    console.log('互斥过滤自测：500 次生成，剔除候选 ' + filterStats.prevented + ' 个，终局修复 ' + filterStats.repaired + ' 次');
    var requiresRepaired = checkRequiresRepair(GIG, mulberry32(41));
    console.log('依赖兜底自测：1000 次生成，触发终局修复 ' + requiresRepaired + ' 次');
    var combatRejected = checkCombatFilter(GIG, mulberry32(51));
    console.log('combat 硬兼容自测：200 次生成，剔除候选 ' + combatRejected + ' 个');

    var stats = runGenerations(GIG, data);
    console.log('生成完成：' + RUNS + ' 次，残留冲突 ' + stats.residual + ' 次，抛异常 ' + stats.exceptions + ' 次，抽中词条 ' + stats.picksTotal + ' 条次');
    printDistribution(GIG, stats);

    var doc = checkPrompt(GIG, stats, data);
    if (doc) {
        console.log('提示词字数：' + doc.length + '，章节数：' + GIG.prompt.CHAPTER_TITLES.length);
    }

    if (warnings.length) {
        console.log('');
        console.log('警告 ' + warnings.length + ' 条：');
        warnings.forEach(function (w) { console.log('  - ' + w); });
    }

    console.log('');
    if (problems.length) {
        console.log('违规 ' + problems.length + ' 条：');
        problems.slice(0, 60).forEach(function (p) { console.log('  - ' + p); });
        if (problems.length > 60) console.log('  ……其余 ' + (problems.length - 60) + ' 条省略');
        console.log('结论：不通过，用时 ' + ((Date.now() - started) / 1000).toFixed(1) + ' 秒');
        process.exitCode = 1;
        return;
    }
    console.log('结论：通过，用时 ' + ((Date.now() - started) / 1000).toFixed(1) + ' 秒');
    process.exitCode = 0;
}

main();
