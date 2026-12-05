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

// ---------------------------------------------------------------------
// 六轴口径：六张卡、六个组、四百八十条词条，每卡一条，抽六条
// ---------------------------------------------------------------------
var AXIS_KEYS = ['world', 'mechanic', 'twist', 'goal', 'failure', 'style'];
var AXIS_COUNT = 6;
var GROUP_TOTAL = 6;
var ENTRY_TOTAL = 480;
var AXIS_TARGET = 80;
var AXIS_MIN = Math.ceil(AXIS_TARGET * 0.95);
var ALLOWED_ENTRY_FIELDS = {
    name: true, plain: true, desc: true, group: true, requires: true, bans: true
};
var REQUIRED_ENTRY_FIELDS = ['name', 'plain', 'desc', 'group', 'requires', 'bans'];
var NAME_MIN = 4, NAME_MAX = 12;
var DESC_MIN = 20, DESC_MAX = 40;
// 卡面句字数按卡：world 与 mechanic 三十到五十字，twist 二十五到四十字，其余二十到三十五字
var PLAIN_RANGE = {
    world: [30, 50],
    mechanic: [30, 50],
    twist: [25, 40],
    goal: [20, 35],
    failure: [20, 35],
    style: [20, 35]
};
var BANS_TOTAL_MIN = 10, BANS_TOTAL_MAX = 20;
var BANS_PER_ENTRY_MAX = 2;

// ---------------------------------------------------------------------
// 五条禁令的词表，取自 temp/style-guide.md『五条禁令』
// ---------------------------------------------------------------------
var ADVERBS = ['很', '非常', '更', '最', '已经', '立刻', '马上', '突然', '逐渐', '略微', '稍',
    '几乎', '相当', '极其', '特别', '尤其', '只', '都', '也', '还', '又', '才', '就', '便',
    '正', '正在', '将要', '始终', '一直', '总是', '常常', '偶尔', '重新', '再次', '分别',
    '共同', '一起', '相互', '彼此'];
var ADJECTIVES = ['漂亮', '紧张', '危险', '丰富', '独特', '巨大', '微小', '复杂', '简单', '精致',
    '粗糙', '明亮', '暗淡', '安静', '嘈杂', '冰冷', '温暖', '重要', '关键'];
var TRANSITIONS = ['但是', '但', '不过', '然而', '却', '反而', '只是', '虽然', '尽管', '即使',
    '哪怕', '否则', '不然'];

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
    var GIG = global.window.GIG;
    GIG.data = GIG.data || {};
    return GIG;
}

function charLength(str) {
    return Array.from(String(str)).length;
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

// ---------------------------------------------------------------------
// 内置最小样例数据：六轴各造两条，带 group 与空 tags。
// 文案避开五条禁令，供抽取、过滤、退化与模板以外的全流程自测。
// ---------------------------------------------------------------------
var STUB_SUFFIX = {
    world: '题材', mechanic: '机制', twist: '转折', goal: '目标', failure: '失败', style: '风格'
};
var STUB_PLAIN_LONG = '玩家在封锁区外的旧仓库接管一批无人认领的货箱并把它运出关卡大门';
var STUB_PLAIN_SHORT = '玩家把散落的零件搬进仓库并按次序装到货架上';
var STUB_DESC = '写清货箱与关卡的牵制关系以及扩写时要守住的那条规则';

function stubEntry(axis, k) {
    var suffix = STUB_SUFFIX[axis.key];
    var longPlain = axis.key === 'world' || axis.key === 'mechanic' || axis.key === 'twist';
    var entry = {
        name: '样本' + (k === 0 ? '甲' : '乙') + suffix,
        plain: longPlain ? STUB_PLAIN_LONG : STUB_PLAIN_SHORT,
        desc: STUB_DESC,
        group: axis.key,
        requires: [],
        bans: [],
        tags: []
    };
    return entry;
}

function buildStubData(axes) {
    var data = {};
    axes.forEach(function (axis) {
        data[axis.key] = [stubEntry(axis, 0), stubEntry(axis, 1)];
    });
    // 三条双向 bans：前一条由已选词条的 bans 命中候选，后两条由候选的 bans 命中已选词条
    data.world[0].bans.push('mechanic/样本乙机制');
    data.mechanic[0].bans.push('world/样本乙题材');
    data.twist[0].bans.push('goal/样本甲目标');
    return data;
}

// ---------------------------------------------------------------------
// 轴定义校验：六轴六组，各一组，picks 1，target 80
// ---------------------------------------------------------------------
function checkAxisMeta(GIG) {
    var axes = GIG.axes || [];
    if (axes.length === 0) {
        fail('data/axes.js 未导出轴定义');
        return;
    }
    if (axes.length !== AXIS_COUNT) fail('轴数应为 ' + AXIS_COUNT + ' 条，实际 ' + axes.length + ' 条');
    var keys = {};
    var layers = { play: true, world: true };
    var roles = { skeleton: true, flavor: true };
    var colors = { blue: true, purple: true, green: true, yellow: true, red: true, cyan: true };
    var roleCounts = { skeleton: 0, flavor: 0 };
    var groupTotal = 0;
    var targetTotal = 0;

    axes.forEach(function (axis) {
        if (keys[axis.key]) fail('轴 key 重复：' + axis.key);
        keys[axis.key] = true;
        if (AXIS_KEYS.indexOf(axis.key) === -1) fail('轴清单多出 ' + axis.key + '，六轴之外的键一律不接受');
        if (!layers[axis.layer]) fail(axis.key + ' 的 layer 非法：' + axis.layer);
        if (!roles[axis.role]) fail(axis.key + ' 的 role 非法：' + axis.role);
        else roleCounts[axis.role]++;
        if (!colors[axis.color]) fail(axis.key + ' 的 color 非法：' + axis.color);
        if (axis.target !== AXIS_TARGET) fail(axis.key + ' 的 target 应为 ' + AXIS_TARGET + '，实际 ' + axis.target);
        if (axis.minPicks !== 1) fail(axis.key + ' 的 minPicks 应为 1，实际 ' + axis.minPicks);
        if (axis.maxPicks !== 1) fail(axis.key + ' 的 maxPicks 应为 1，实际 ' + axis.maxPicks);
        if (axis.defaultOn !== true) fail(axis.key + ' 的 defaultOn 应为 true');
        if (!axis.hint) fail(axis.key + ' 缺少 hint');

        if (!Array.isArray(axis.groups) || axis.groups.length === 0) {
            fail(axis.key + ' 缺少 groups 数组，抽取按组过滤，没有组就无从计条数');
            return;
        }
        if (axis.groups.length !== 1) fail(axis.key + ' 应只有一组，实际 ' + axis.groups.length + ' 组');
        var ids = {};
        var picksSum = 0;
        var targetSum = 0;
        axis.groups.forEach(function (group) {
            if (!group || typeof group.id !== 'string' || !group.id) {
                fail(axis.key + ' 有组缺少 id');
            } else if (ids[group.id]) {
                fail(axis.key + ' 的组 id 重复：' + group.id);
            } else {
                ids[group.id] = true;
            }
            if (group && group.id !== axis.key) {
                fail(axis.key + ' 的组 id 应等于轴 key，实际 ' + (group && group.id));
            }
            if (!group || !group.label) fail(axis.key + '.' + (group && group.id) + ' 缺少组中文名');
            if (!group || group.picks !== 1) fail(axis.key + '.' + (group && group.id) + ' 的 picks 应为 1');
            if (!group || group.target !== AXIS_TARGET) {
                fail(axis.key + '.' + (group && group.id) + ' 的 target 应为 ' + AXIS_TARGET);
            }
            picksSum += (group && group.picks) || 0;
            targetSum += (group && group.target) || 0;
        });
        groupTotal += axis.groups.length;
        targetTotal += axis.target || 0;
        if (axis.minPicks !== picksSum) fail(axis.key + ' 的 minPicks 应为各组 picks 之和 ' + picksSum);
        if (axis.maxPicks !== picksSum) fail(axis.key + ' 的 maxPicks 应为各组 picks 之和 ' + picksSum);
        if (axis.target !== targetSum) fail(axis.key + ' 的 target 应为各组 target 之和 ' + targetSum);
    });

    AXIS_KEYS.forEach(function (key) {
        if (!keys[key]) fail('轴清单缺少 ' + key);
    });
    if (groupTotal !== GROUP_TOTAL) fail('组数应为 ' + GROUP_TOTAL + ' 个，实际 ' + groupTotal + ' 个');
    if (targetTotal !== ENTRY_TOTAL) fail('各轴 target 之和应为 ' + ENTRY_TOTAL + ' 条，实际 ' + targetTotal + ' 条');
    if (roleCounts.skeleton !== 4 || roleCounts.flavor !== 2) {
        fail('role 应为骨架四卡、修饰两卡，实际骨架 ' + roleCounts.skeleton + ' 条、修饰 ' + roleCounts.flavor + ' 条');
    }

    var order = GIG.drawOrder || [];
    if (order.join('、') !== AXIS_KEYS.join('、')) {
        fail('抽取顺序应为 ' + AXIS_KEYS.join('、') + '，实际 ' + (order.join('、') || '空'));
    }
}

// ---------------------------------------------------------------------
// 装载真实词库：六份 data/<key>.js，缺件与导出为空都记失败
// ---------------------------------------------------------------------
function loadRealData(GIG) {
    var data = {};
    var missing = [];
    AXIS_KEYS.forEach(function (key) {
        var file = path.join(ROOT, 'data', key + '.js');
        if (!fs.existsSync(file)) {
            missing.push('data/' + key + '.js');
            data[key] = [];
            return;
        }
        try {
            require(file);
        } catch (err) {
            fail('装载 data/' + key + '.js 抛异常：' + err.message);
            data[key] = [];
            return;
        }
        var pool = GIG.data ? GIG.data[key] : null;
        data[key] = Array.isArray(pool) ? pool : [];
    });

    var extra = [];
    fs.readdirSync(path.join(ROOT, 'data')).forEach(function (file) {
        if (!/\.js$/.test(file) || file === 'axes.js') return;
        var key = file.slice(0, -3);
        if (AXIS_KEYS.indexOf(key) === -1) extra.push(file);
    });
    if (extra.length) warn('data 目录有六轴之外的文件：' + extra.join('、'));

    return { data: data, missing: missing };
}

// ---------------------------------------------------------------------
// 条数：每卡不低于 80 的九成五向上取整，全部合计 480
// ---------------------------------------------------------------------
function checkCounts(data, missing) {
    var total = 0;
    AXIS_KEYS.forEach(function (key) {
        var pool = Array.isArray(data[key]) ? data[key] : [];
        total += pool.length;
        if (STUB) {
            if (pool.length !== 2) fail(key + ' 轴样例应为 2 条，实际 ' + pool.length + ' 条');
            return;
        }
        if (pool.length < AXIS_MIN) {
            fail(key + ' 轴条数不足：' + pool.length + ' 条，目标 ' + AXIS_TARGET + ' 条，最低 ' + AXIS_MIN + ' 条');
        }
    });
    if (!STUB && total !== ENTRY_TOTAL) {
        fail('词条总数应为 ' + ENTRY_TOTAL + ' 条，实际 ' + total + ' 条');
    }
    (missing || []).forEach(function (file) {
        fail('缺少轴文件：' + file + '（该卡没有词条）');
    });
    return total;
}

// ---------------------------------------------------------------------
// 词条字段与文案
// ---------------------------------------------------------------------
function checkVoice(text, where, field) {
    var s = String(text);
    ADVERBS.forEach(function (word) {
        if (s.indexOf(word) !== -1) fail(where + ' ' + field + ' 含副词「' + word + '」');
    });
    ADJECTIVES.forEach(function (word) {
        if (s.indexOf(word) !== -1) fail(where + ' ' + field + ' 含形容词「' + word + '」');
    });
    TRANSITIONS.forEach(function (word) {
        if (s.indexOf(word) !== -1) fail(where + ' ' + field + ' 含转折词「' + word + '」');
    });
    if (/[0-9０-９]/.test(s)) fail(where + ' ' + field + ' 含阿拉伯数字');
    if (/[%％]/.test(s)) fail(where + ' ' + field + ' 含百分号');
    if (/第[0-9０-９一二三四五六七八九十百千万]/.test(s)) fail(where + ' ' + field + ' 含序数写法');
    s.split(/[。！？；]/).forEach(function (clause) {
        var segments = clause.split(/[、，]/).filter(function (part) { return part.trim().length > 0; });
        if (segments.length >= 3) fail(where + ' ' + field + ' 出现三项以上顿号或逗号并列（排比）');
    });
}

function checkEntryShape(entry, axisKey, where) {
    REQUIRED_ENTRY_FIELDS.forEach(function (field) {
        if (!Object.prototype.hasOwnProperty.call(entry, field)) {
            fail(where + ' 缺少字段 ' + field);
        }
    });
    Object.keys(entry).forEach(function (field) {
        if (ALLOWED_ENTRY_FIELDS[field]) return;
        // 契约里没有 tags 与 weight；样例数据带空 tags 只为证明引擎不依赖它
        if (STUB && field === 'tags' && Array.isArray(entry.tags) && entry.tags.length === 0) return;
        fail(where + ' 出现契约外字段：' + field);
    });
    ['requires', 'bans'].forEach(function (field) {
        if (Object.prototype.hasOwnProperty.call(entry, field) && !Array.isArray(entry[field])) {
            fail(where + ' 的 ' + field + ' 不是数组');
        }
    });
    if (Object.prototype.hasOwnProperty.call(entry, 'requires') && Array.isArray(entry.requires)) {
        if (entry.requires.length > 0) {
            fail(where + ' 的 requires 应为空数组，新库不使用结构依赖');
        }
    }
}

function checkEntryText(entry, axisKey, where) {
    if (typeof entry.name === 'string' && entry.name) {
        var nameLen = charLength(entry.name);
        if (nameLen < NAME_MIN || nameLen > NAME_MAX) {
            fail(where + ' 名称字数 ' + nameLen + '，契约要求 ' + NAME_MIN + ' 到 ' + NAME_MAX + ' 字');
        }
    }
    if (typeof entry.plain === 'string' && entry.plain) {
        var range = PLAIN_RANGE[axisKey] || [20, 35];
        var plainLen = charLength(entry.plain);
        if (plainLen < range[0] || plainLen > range[1]) {
            fail(where + ' plain 字数 ' + plainLen + '，' + axisKey + ' 卡要求 ' + range[0] + ' 到 ' + range[1] + ' 字');
        }
    }
    if (typeof entry.desc === 'string' && entry.desc) {
        var descLen = charLength(entry.desc);
        if (descLen < DESC_MIN || descLen > DESC_MAX) {
            fail(where + ' desc 字数 ' + descLen + '，契约要求 ' + DESC_MIN + ' 到 ' + DESC_MAX + ' 字');
        }
    }
}

function checkEntries(data) {
    var total = 0;
    AXIS_KEYS.forEach(function (key) {
        var pool = data[key];
        if (!Array.isArray(pool)) {
            fail(key + ' 未导出词条数组');
            return;
        }
        total += pool.length;
        var names = {};
        var groupCounts = {};
        pool.forEach(function (entry, index) {
            var where = key + '[' + index + ']' + (entry && entry.name ? '（' + entry.name + '）' : '');
            if (!entry || typeof entry !== 'object') {
                fail(where + ' 不是对象');
                return;
            }
            checkEntryShape(entry, key, where);

            if (typeof entry.name !== 'string' || !entry.name.trim()) {
                fail(where + ' 缺少 name');
            } else {
                if (names[entry.name]) fail(key + ' 内重名：' + entry.name);
                names[entry.name] = true;
            }
            if (typeof entry.plain !== 'string' || !entry.plain.trim()) fail(where + ' 缺少 plain');
            if (typeof entry.desc !== 'string' || !entry.desc.trim()) fail(where + ' 缺少 desc');

            if (typeof entry.group !== 'string' || !entry.group.trim()) {
                fail(where + ' 缺少 group，抽取按组过滤，缺 group 的词条无法入池');
            } else if (entry.group !== key) {
                fail(where + ' 的 group 应等于轴 key「' + key + '」，实际「' + entry.group + '」');
            } else {
                groupCounts[entry.group] = (groupCounts[entry.group] || 0) + 1;
            }

            checkEntryText(entry, key, where);
            ['name', 'plain', 'desc'].forEach(function (field) {
                if (typeof entry[field] === 'string' && entry[field]) checkVoice(entry[field], where, field);
            });
        });
        if (!STUB && (groupCounts[key] || 0) !== pool.length) {
            fail(key + ' 轴有词条的 group 不等于轴 key，组内计数与条数不一致');
        }
    });
    return total;
}

// ---------------------------------------------------------------------
// bans 检查：写法、轴 key、引用存在、不同轴、一条至多两条、不重复、全库十到二十条
// ---------------------------------------------------------------------
function checkBansLibrary(data) {
    var index = {};
    AXIS_KEYS.forEach(function (key) {
        (data[key] || []).forEach(function (entry) {
            if (entry && entry.name) index[key + '/' + entry.name] = { axis: key, item: entry };
        });
    });

    var total = 0;
    AXIS_KEYS.forEach(function (key) {
        (data[key] || []).forEach(function (entry, index2) {
            if (!entry || typeof entry !== 'object') return;
            var where = key + '[' + index2 + ']' + (entry.name ? '（' + entry.name + '）' : '');
            if (!Array.isArray(entry.bans)) return;
            if (entry.bans.length > BANS_PER_ENTRY_MAX) {
                fail(where + ' 的 bans 有 ' + entry.bans.length + ' 条，一条词条至多 ' + BANS_PER_ENTRY_MAX + ' 条');
            }
            var seen = {};
            entry.bans.forEach(function (ref) {
                total++;
                if (typeof ref !== 'string' || !/^[a-z]+\/.+$/.test(ref)) {
                    fail(where + ' 的 bans 写法不是 轴key/词条name：' + JSON.stringify(ref));
                    return;
                }
                var slash = ref.indexOf('/');
                var axisKey = ref.slice(0, slash);
                if (AXIS_KEYS.indexOf(axisKey) === -1) {
                    fail(where + ' 的 bans 引用了非法轴 key：' + ref);
                } else if (axisKey === key) {
                    fail(where + ' 的 bans 写了同轴引用：' + ref);
                }
                if (!index[ref]) {
                    fail(where + ' 的 bans 引用了不存在的词条：' + ref);
                }
                if (seen[ref]) fail(where + ' 的 bans 有重复引用：' + ref);
                seen[ref] = true;
            });
        });
    });
    if (!STUB && (total < BANS_TOTAL_MIN || total > BANS_TOTAL_MAX)) {
        fail('全库 bans 应为 ' + BANS_TOTAL_MIN + ' 到 ' + BANS_TOTAL_MAX + ' 条，实际 ' + total + ' 条');
    }
    console.log('bans 总数：' + total + ' 条');
}

// ---------------------------------------------------------------------
// 双向 bans 过滤自测：正写与反写各造一例，确认候选被剔除
// ---------------------------------------------------------------------
function checkBansFilterSelfTest(GIG) {
    var engine = GIG.engine;
    if (!engine) {
        fail('引擎未导出 GIG.engine');
        return;
    }
    var axes = [
        { key: 'world', label: '题材', layer: 'world', role: 'flavor', minPicks: 1, maxPicks: 1,
            target: 2, defaultOn: true, color: 'blue', hint: '自测', groups: [{ id: 'world', label: '题材', picks: 1, target: 2 }] },
        { key: 'mechanic', label: '机制', layer: 'play', role: 'skeleton', minPicks: 1, maxPicks: 1,
            target: 2, defaultOn: true, color: 'cyan', hint: '自测', groups: [{ id: 'mechanic', label: '机制', picks: 1, target: 2 }] }
    ];
    function entry(name, axisKey, bans) {
        return { name: name, plain: '自测文案', desc: '自测文案', group: axisKey, requires: [], bans: bans || [] };
    }
    function zero() { return 0; }

    // 正向：已选词条的 bans 命中候选的引用
    var forward = {
        world: [entry('甲处境', 'world', ['mechanic/丙机制'])],
        mechanic: [entry('丙机制', 'mechanic'), entry('丁机制', 'mechanic')]
    };
    var f = engine.generate({ axes: axes, data: forward, rand: zero });
    var fPick = (f.sel.mechanic || [])[0];
    if (!fPick || fPick.name !== '丁机制') {
        fail('双向 bans 正向过滤未生效：mechanic 抽到 ' + (fPick && fPick.name));
    }
    if (!f.trace || f.trace.preventedByFilter === 0) fail('双向 bans 正向过滤没有剔除候选');

    // 反向：候选的 bans 命中已选词条的引用
    var reverse = {
        world: [entry('甲处境', 'world')],
        mechanic: [entry('丙机制', 'mechanic', ['world/甲处境']), entry('丁机制', 'mechanic')]
    };
    var r = engine.generate({ axes: axes, data: reverse, rand: zero });
    var rPick = (r.sel.mechanic || [])[0];
    if (!rPick || rPick.name !== '丁机制') {
        fail('双向 bans 反向过滤未生效：mechanic 抽到 ' + (rPick && rPick.name));
    }
    if (!r.trace || r.trace.preventedByFilter === 0) fail('双向 bans 反向过滤没有剔除候选');

    // 终局校验两向都能识别
    var conflicts = engine.checkConflicts({
        world: [entry('甲处境', 'world', ['mechanic/丙机制'])],
        mechanic: [entry('丙机制', 'mechanic')]
    }, { axes: axes });
    if (conflicts.filter(function (v) { return v.kind === 'bans'; }).length === 0) {
        fail('终局校验未检出 bans 冲突');
    }

    // 退化：候选全被禁时取命中最少者，并记入 degradedPicks 与 degradedByAxis
    var allBanned = {
        world: [entry('甲处境', 'world', ['mechanic/丙机制', 'mechanic/丁机制'])],
        mechanic: [entry('丙机制', 'mechanic'), entry('丁机制', 'mechanic')]
    };
    var dg = engine.generate({ axes: axes, data: allBanned, rand: zero });
    if (!dg || dg.trace.degradedPicks < 1) fail('候选全被禁时没有记退化抽取');
    if (!dg || !dg.trace.degradedByAxis.mechanic) fail('退化抽取没有按卡记账');

    // 单轴重抽：其余卡不动，本轴按其余已选词条重建已禁集合
    var pool = {
        world: [entry('甲处境', 'world', ['mechanic/丙机制']), entry('乙处境', 'world')],
        mechanic: [entry('丙机制', 'mechanic'), entry('丁机制', 'mechanic')]
    };
    var base = engine.generate({ axes: axes, data: pool, rand: zero });
    var reroll = engine.rerollAxis({ axes: axes, data: pool, prevSel: base.sel, key: 'world', rand: zero });
    if (!reroll || !reroll.sel.world || reroll.sel.world[0].name !== '乙处境') {
        fail('单轴重抽没有换掉本轴词条：world 抽到 ' + (reroll && reroll.sel.world && reroll.sel.world[0].name));
    }
    if (!reroll || !reroll.sel.mechanic || reroll.sel.mechanic[0].name !== '丁机制') {
        fail('单轴重抽影响了其余卡：mechanic 变成 ' + (reroll && reroll.sel.mechanic && reroll.sel.mechanic[0].name));
    }

    console.log('双向 bans 过滤自测：正向抽到 ' + (fPick && fPick.name) + '，反向抽到 ' + (rPick && rPick.name)
        + '，终局校验检出 ' + conflicts.length + ' 条，退化 ' + dg.trace.degradedPicks + ' 次，单轴重抽 world 换成 '
        + (reroll && reroll.sel.world && reroll.sel.world[0].name));
}

// ---------------------------------------------------------------------
// 生成十万次
// ---------------------------------------------------------------------
function runGenerations(GIG, data) {
    var engine = GIG.engine;
    var axes = GIG.axes;
    var rand = mulberry32(20261205);

    var counts = {};
    axes.forEach(function (axis) {
        counts[axis.key] = {};
        (data[axis.key] || []).forEach(function (entry) { counts[axis.key][entry.name] = 0; });
    });

    var enabled = new Set(axes.map(function (axis) { return axis.key; }));
    var residual = 0;
    var exceptions = 0;
    var picksTotal = 0;
    var picksMismatch = 0;
    var sample = null;
    var preventedSum = 0, preventedMax = 0, preventedBuckets = [0, 0, 0, 0, 0];
    var repairedSum = 0, repairedMax = 0, repairedNonZero = 0, repairedBuckets = [0, 0, 0, 0, 0];
    var degradedTotal = 0, degradedMax = 0;
    var degradedByAxis = {};

    for (var i = 0; i < RUNS; i++) {
        var result;
        try {
            result = engine.generate({
                axes: axes,
                data: data,
                enabledKeys: enabled,
                lockedKeys: new Set(),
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
        if (tr.preventedByFilter === 0) preventedBuckets[0]++;
        else if (tr.preventedByFilter <= 5) preventedBuckets[1]++;
        else if (tr.preventedByFilter <= 20) preventedBuckets[2]++;
        else if (tr.preventedByFilter <= 50) preventedBuckets[3]++;
        else preventedBuckets[4]++;

        repairedSum += tr.fixes.length;
        if (tr.fixes.length > repairedMax) repairedMax = tr.fixes.length;
        if (tr.fixes.length > 0) repairedNonZero++;
        if (tr.fixes.length === 0) repairedBuckets[0]++;
        else if (tr.fixes.length === 1) repairedBuckets[1]++;
        else if (tr.fixes.length <= 3) repairedBuckets[2]++;
        else if (tr.fixes.length <= 10) repairedBuckets[3]++;
        else repairedBuckets[4]++;

        degradedTotal += tr.degradedPicks;
        if (tr.degradedPicks > degradedMax) degradedMax = tr.degradedPicks;
        Object.keys(tr.degradedByAxis || {}).forEach(function (key) {
            degradedByAxis[key] = (degradedByAxis[key] || 0) + tr.degradedByAxis[key];
        });

        var picks = 0;
        Object.keys(result.sel).forEach(function (key) {
            var list = result.sel[key] || [];
            picks += list.length;
            list.forEach(function (item) {
                if (counts[key] && counts[key][item.name] !== undefined) counts[key][item.name]++;
                picksTotal++;
            });
        });
        if (result.trace.picks) {
            var expected = 0;
            Object.keys(result.trace.picks).forEach(function (key) {
                expected += result.trace.picks[key];
            });
            if (picks !== expected) picksMismatch++;
        }
    }

    if (exceptions > 0) fail('生成抛异常 ' + exceptions + ' 次');

    var expectedPicks = axes.filter(function (axis) {
        return (data[axis.key] || []).length > 0;
    }).length;
    if (sample && sample.trace && sample.trace.picks) {
        var sum = 0;
        Object.keys(sample.trace.picks).forEach(function (key) { sum += sample.trace.picks[key]; });
        if (sum !== expectedPicks) {
            fail('每份产物的抽中条数应为 ' + expectedPicks + ' 条，实际 ' + sum + ' 条');
        }
        axes.forEach(function (axis) {
            if ((data[axis.key] || []).length && sample.trace.picks[axis.key] !== 1) {
                fail('每份产物的 ' + axis.key + ' 轴应抽 1 条，实际 ' + (sample.trace.picks[axis.key] || 0) + ' 条');
            }
        });
    }

    return {
        counts: counts,
        residual: residual,
        exceptions: exceptions,
        picksTotal: picksTotal,
        picksMismatch: picksMismatch,
        sample: sample,
        expectedPicks: expectedPicks,
        prevented: { sum: preventedSum, max: preventedMax, buckets: preventedBuckets },
        repaired: { sum: repairedSum, max: repairedMax, nonZero: repairedNonZero, buckets: repairedBuckets },
        degraded: { total: degradedTotal, max: degradedMax, byAxis: degradedByAxis }
    };
}

function printDistribution(GIG, stats) {
    console.log('');
    console.log('每卡出现次数分布（共 ' + RUNS + ' 次生成，每份抽样 ' + stats.expectedPicks + ' 条）');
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
    var p = stats.prevented;
    var r = stats.repaired;
    var d = stats.degraded;
    console.log('  preventedByFilter：总数 ' + p.sum + '，平均 ' + (p.sum / RUNS).toFixed(2) + '，最大 ' + p.max
        + '，分布 0:' + p.buckets[0] + ' 1-5:' + p.buckets[1] + ' 6-20:' + p.buckets[2]
        + ' 21-50:' + p.buckets[3] + ' >50:' + p.buckets[4]);
    console.log('  终局修复（fixes 条数）：平均 ' + (r.sum / RUNS).toFixed(3) + '，最大 ' + r.max
        + '，非零 ' + r.nonZero + ' 次，分布 0:' + r.buckets[0] + ' 1:' + r.buckets[1]
        + ' 2-3:' + r.buckets[2] + ' 4-10:' + r.buckets[3] + ' >10:' + r.buckets[4]);
    var axisParts = GIG.axes.map(function (axis) {
        return axis.key + ' ' + (d.byAxis[axis.key] || 0);
    });
    console.log('  退化抽取：总数 ' + d.total + '，平均 ' + (d.total / RUNS).toFixed(3)
        + '，单份最大 ' + d.max + '，按卡：' + axisParts.join('、'));
    var zeroAll = [];
    GIG.axes.forEach(function (axis) {
        var table = stats.counts[axis.key] || {};
        Object.keys(table).forEach(function (name) {
            if (table[name] === 0) zeroAll.push(axis.key + '/' + name);
        });
    });
    console.log('  全部零次词条：' + (zeroAll.length ? zeroAll.length + ' 条：' + zeroAll.join('、') : '无'));
}

// ---------------------------------------------------------------------
// 主流程
// ---------------------------------------------------------------------
function main() {
    var started = Date.now();
    console.log('模式：' + (STUB ? '最小样例数据自测' : '真实词库') + '，生成次数：' + RUNS);

    var GIG = loadRuntime();

    checkAxisMeta(GIG);

    var data;
    var missing = [];
    if (STUB) {
        data = buildStubData(GIG.axes || []);
    } else {
        var loaded = loadRealData(GIG);
        data = loaded.data;
        missing = loaded.missing;
    }

    var totalEntries = checkCounts(data, missing);
    var groupTotal = (GIG.axes || []).reduce(function (s, axis) {
        return s + ((axis && axis.groups) || []).length;
    }, 0);
    console.log('轴数量：' + (GIG.axes || []).length + '，组数量：' + groupTotal + '，词条总数：' + totalEntries);
    console.log('条数口径：每卡目标 ' + AXIS_TARGET + ' 条，最低 ' + AXIS_MIN + ' 条，六卡合计 ' + ENTRY_TOTAL + ' 条');

    checkEntries(data);
    checkBansLibrary(data);

    if (problems.length === 0) {
        checkBansFilterSelfTest(GIG);
    } else {
        console.log('结构检查有违规，跳过双向过滤自测与生成校验');
    }

    if (problems.length === 0) {
        var stats = runGenerations(GIG, data);
        console.log('生成完成：' + RUNS + ' 次，残留冲突 ' + stats.residual + ' 次，抛异常 ' + stats.exceptions
            + ' 次，抽中词条 ' + stats.picksTotal + ' 条次');
        if (stats.picksMismatch > 0) {
            fail('每份产物 trace.picks 合计与选区条数不一致 ' + stats.picksMismatch + ' 次');
        }
        printDistribution(GIG, stats);
    }

    if (warnings.length) {
        console.log('');
        console.log('警告 ' + warnings.length + ' 条：');
        warnings.forEach(function (w) { console.log('  - ' + w); });
    }

    console.log('');
    if (problems.length) {
        console.log('违规 ' + problems.length + ' 条：');
        problems.slice(0, 40).forEach(function (p) { console.log('  - ' + p); });
        if (problems.length > 40) console.log('  ……其余 ' + (problems.length - 40) + ' 条省略');
        console.log('结论：不通过，用时 ' + ((Date.now() - started) / 1000).toFixed(1) + ' 秒');
        process.exitCode = 1;
        return;
    }
    console.log('结论：通过，用时 ' + ((Date.now() - started) / 1000).toFixed(1) + ' 秒');
    process.exitCode = 0;
}

main();
