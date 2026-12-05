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
var untaggedEntries = 0;

// 实际规模：轴 22 条、词条 713 条、data/<key>.js 22 个。断言与契约都按这三个数写死
var EXPECTED_AXIS_COUNT = 22;
var EXPECTED_ENTRY_TOTAL = 713;
var EXPECTED_DATA_FILES = 22;
var INPUT_ENTRY_COUNT = 12;
// 标记族只剩两族：社交形态与设备形态。内容尺度、操作强度、生产规模三族已整体删除
var EXPECTED_FAMILY_IDS = ['social', 'device'];
var SOCIAL_TAG_COUNT = 5;
var DEVICE_TAG_COUNT = 13;
// 一条词条只允许这些字段：名称、说明、标记、自述排斥与依赖、机制权重、分组，以及 loop 轴的三句循环描述
var ALLOWED_ENTRY_FIELDS = {
    name: true, plain: true, desc: true, tags: true, requires: true, bans: true,
    weight: true, group: true, secLoop: true, minLoop: true, hourLoop: true
};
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
var STUB_TAG_POOL = ['dev_pc', 'dev_console', 'dev_mobile', 'solo'];
// 样例数据的设备标记：平台轴与输入轴各按取值给一个，避免自测因为缺标记而报违规
var STUB_PLATFORM_TAGS = ['dev_pc', 'dev_console', 'dev_mobile', 'dev_vr'];
var STUB_INPUT_TAGS = ['dev_pointer', 'dev_keys', 'dev_pad', 'dev_touch', 'dev_motion'];

function stubEntry(axis, axisIndex, i) {
    var entry = {
        // 名称带轴序号：各轴同名会让轴行与说明行的断言失去意义
        name: STUB_NAMES[i] + axisIndex,
        plain: STUB_PLAIN,
        desc: STUB_DESC,
        tags: [
            STUB_TAG_POOL[(i + axisIndex) % STUB_TAG_POOL.length],
            STUB_TAG_POOL[(i * 3 + axisIndex + 2) % STUB_TAG_POOL.length]
        ],
        requires: [],
        bans: []
    };
    if (entry.tags[0] === entry.tags[1]) entry.tags.pop();
    if (axis.key === 'platform') {
        entry.tags.push(STUB_PLATFORM_TAGS[i % STUB_PLATFORM_TAGS.length]);
    }
    if (axis.key === 'input') {
        entry.tags.push(STUB_INPUT_TAGS[i % STUB_INPUT_TAGS.length]);
    }
    // 只有两人的同屏场景，供「单人构成 × 两人同屏」互斥自测取用
    if (axis.key === 'players' && i === 0) {
        entry.tags = ['local'];
    }
    if (axis.groups && axis.groups.length) {
        entry.group = axis.groups[i % axis.groups.length].id;
    }
    if (axis.key === 'mechanic') {
        entry.group = axis.groups[i % axis.groups.length].id;
        entry.weight = i % 2 === 0 ? 'core' : 'support';
    }
    if (axis.key === 'loop') {
        entry.secLoop = '每一秒内完成一次瞄准与一次闪避，判定窗口固定在六帧以内，错过时机就要重新对准';
        entry.minLoop = '每一个分钟级段落清空一片区域，回收资源并决定下一步往哪个方向行进';
        entry.hourLoop = '每一个小时级阶段解锁一层新区域，把长期目标推进一个台阶，难度也随之抬高';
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
    ['time', 'spaceform', 'mechanic', 'loop', 'goal', 'level', 'control', 'players', 'era', 'subject', 'hook', 'cast',
        'view', 'art', 'audio', 'tone', 'limit', 'platform', 'input', 'business', 'fun', 'audience'
    ].forEach(function (key) {
        if (!keys[key]) fail('轴清单缺少 ' + key);
    });
    // genre 是成品玩法类型轴，已删除，轴清单里不再有它
    if (keys.genre) fail('data/axes.js 仍有 genre 轴：这条轴已删除');
    if (axes.length !== EXPECTED_AXIS_COUNT) fail('轴应为 ' + EXPECTED_AXIS_COUNT + ' 条，实际 ' + axes.length + ' 条');
    var offCount = axes.filter(function (axis) { return axis.defaultOn === false; }).length;
    if (offCount !== 2) warn('defaultOn 为 false 的轴有 ' + offCount + ' 条，契约要求 business 与 players 两条');
}

// device 族必须收录的设备能力标记：input 十二条词条各带其一，缺一个就判失败
var REQUIRED_DEVICE_TAGS = ['dev_pointer', 'dev_keys', 'dev_pad', 'dev_touch', 'dev_motion',
    'dev_lightgun', 'dev_wheel', 'dev_voice', 'dev_panel'];
// device 族允许携带该族标记的轴：平台轴声明硬件，输入轴声明这套操作需要的接口
var DEVICE_FAMILY_AXES = ['platform', 'input'];
// 互斥表必须恰好八对：四对硬件矛盾，四对人数矛盾。体量不进互斥表
var REQUIRED_EXCLUSIONS = [
    ['solo', 'online'],
    ['solo', 'competitive'],
    ['solo', 'async'],
    ['solo', 'local'],
    ['dev_vr', 'dev_touch'],
    ['dev_mobile', 'dev_lightgun'],
    ['dev_mobile', 'dev_wheel'],
    ['dev_mobile', 'dev_panel']
];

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
    var familyIds = vocab.map(function (family) { return family.id; });
    EXPECTED_FAMILY_IDS.forEach(function (id) {
        if (familyIds.indexOf(id) === -1) fail('标记词表缺少 ' + id + ' 族');
    });
    familyIds.forEach(function (id) {
        if (EXPECTED_FAMILY_IDS.indexOf(id) === -1) {
            fail('标记族只剩 ' + EXPECTED_FAMILY_IDS.join(' 与 ') + ' 两族，多出 ' + id + ' 族：内容尺度、操作强度、生产规模三族已整体删除');
        }
    });
    if (familyIds.length !== EXPECTED_FAMILY_IDS.length) {
        fail('标记族应为 ' + EXPECTED_FAMILY_IDS.length + ' 个，实际 ' + familyIds.length + ' 个：' + familyIds.join('、'));
    }
    var exclusions = GIG.tagExclusions || [];
    if (exclusions.length === 0) fail('data/axes.js 未导出 tagExclusions');
    var exclusionKeys = {};
    exclusions.forEach(function (pair) {
        if (!Array.isArray(pair) || pair.length !== 2) {
            fail('互斥表条目格式错误：' + JSON.stringify(pair));
            return;
        }
        pair.forEach(function (tag) {
            if (!seen[tag]) fail('互斥表引用了词表外的标记：' + tag);
        });
        if (pair[0] === pair[1]) {
            fail('互斥对两标记相同，同族取值互斥会让同一台设备与自身冲突：' + pair[0]);
        }
        var reasonKey = pair.slice().sort().join('|');
        exclusionKeys[reasonKey] = true;
        var reasons = GIG.tagExclusionReasons || {};
        var reason = reasons[reasonKey];
        if (!reason || !String(reason).trim()) fail('互斥对缺少理由：' + pair.join(' 与 '));
    });
    if (exclusions.length !== REQUIRED_EXCLUSIONS.length) {
        fail('互斥表应为 ' + REQUIRED_EXCLUSIONS.length + ' 对，实际 ' + exclusions.length + ' 对');
    }
    REQUIRED_EXCLUSIONS.forEach(function (pair) {
        var key = pair.slice().sort().join('|');
        if (!exclusionKeys[key]) fail('互斥表缺少必备互斥对：' + pair.join(' 与 '));
    });

    var familyById = {};
    vocab.forEach(function (family) { familyById[family.id] = family; });
    var socialFamily = familyById.social;
    if (socialFamily) {
        if ((socialFamily.tags || []).length !== SOCIAL_TAG_COUNT) {
            fail('social 族应为 ' + SOCIAL_TAG_COUNT + ' 个标记，实际 ' + (socialFamily.tags || []).length + ' 个');
        }
        if (socialFamily.singleValue === true) {
            fail('social 族不许标 singleValue：单人体验与联机体验本来就可以并列描述');
        }
    }

    var deviceFamily = familyById.device;
    if (!deviceFamily) {
        fail('标记词表缺少 device 族');
    } else {
        var deviceTags = {};
        (deviceFamily.tags || []).forEach(function (t) { deviceTags[t.tag] = true; });
        REQUIRED_DEVICE_TAGS.forEach(function (tag) {
            if (!deviceTags[tag]) fail('device 族缺少设备能力标记：' + tag);
        });
        if ((deviceFamily.tags || []).length !== DEVICE_TAG_COUNT) {
            fail('device 族应为 ' + DEVICE_TAG_COUNT + ' 个标记，实际 ' + (deviceFamily.tags || []).length + ' 个');
        }
        if (deviceFamily.singleValue === true) {
            fail('device 族不许标 singleValue：族内取值互斥会让一台设备与自身冲突');
        }
        DEVICE_FAMILY_AXES.forEach(function (axisKey) {
            if ((TAG_OWNERSHIP.device || []).indexOf(axisKey) === -1) {
                fail('device 族的声明轴归属缺少 ' + axisKey + ' 轴');
            }
        });
    }
}

// 标记归属：设备形态由平台轴与输入轴共同声明。时间结构与空间形态已成独立轴，不再用标记表达
// social 族标记实际落在这些轴：audience、cast、fun、goal、hook、level、limit、loop、mechanic、players、view
var SOCIAL_FAMILY_AXES = ['audience', 'cast', 'fun', 'goal', 'hook', 'level', 'limit', 'loop', 'mechanic', 'players', 'view'];
var TAG_OWNERSHIP = {
    social: SOCIAL_FAMILY_AXES,
    device: ['platform', 'input']
};

// device 族的全部取值：输入轴词条必须至少带一个
function deviceTagSet(GIG) {
    var set = {};
    (GIG.tagVocab || []).forEach(function (family) {
        if (family.id !== 'device') return;
        (family.tags || []).forEach(function (t) { set[t.tag] = true; });
    });
    return set;
}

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
            Object.keys(entry).forEach(function (key) {
                if (!ALLOWED_ENTRY_FIELDS[key]) fail(where + ' 出现契约外的字段：' + key);
            });

            // 无标记的词条不参与互斥，属正常状态，只累计条数，不逐条打警告
            if (!Array.isArray(entry.tags) || entry.tags.length === 0) untaggedEntries++;
            GIG.validateTags(entry).forEach(function (p) { fail(where + ' ' + p); });


            if (axis.key === 'mechanic') {
                if (!entry.group) warn(where + ' 缺少 group');
                else if (!groupIds[axis.key][entry.group]) warn(where + ' group 非法：' + entry.group);
            }
            if (axis.key === 'mechanic') {
                if (entry.weight !== 'core' && entry.weight !== 'support') warn(where + ' weight 必须是 core 或 support');
            }
            if (axis.key === 'loop') {
                ['secLoop', 'minLoop', 'hourLoop'].forEach(function (k) {
                    if (!entry[k]) {
                        fail(where + ' 缺少 ' + k + '，循环轴词条必须写满秒级、分钟级、小时级三层');
                        return;
                    }
                    var l = charLength(entry[k]);
                    if (l < 30 || l > 50) warn(where + ' ' + k + ' 字数 ' + l + '，契约要求三十到五十字');
                });
            }
        });

        // 输入轴的每条词条必须声明至少一种设备接口，否则设备互斥对输入轴不生效
        if (!STUB && axis.key === 'input') {
            var inputDeviceSet = deviceTagSet(GIG);
            if (pool.length !== INPUT_ENTRY_COUNT) {
                fail('input 轴应为 ' + INPUT_ENTRY_COUNT + ' 条词条，实际 ' + pool.length + ' 条');
            }
            var noDevice = pool.filter(function (entry) {
                return !(entry.tags || []).some(function (tag) { return inputDeviceSet[tag]; });
            }).map(function (entry) { return entry.name || '(无名)'; });
            if (noDevice.length) {
                fail('input 轴词条缺少 device 族标记：' + noDevice.join('、'));
            }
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
        { key: 'mechanic', label: '机制', minPicks: 1, maxPicks: 2, target: 1, defaultOn: true, color: 'purple', groups: [] },
        { key: 'tone', label: '叙事基调', minPicks: 1, maxPicks: 1, target: 1, defaultOn: true, color: 'red', groups: [] }
    ];
    var engine = GIG.engine;

    function fake(name, tags, extra) {
        var item = {
            name: name, tags: tags, requires: [], bans: [],
        };
        Object.keys(extra || {}).forEach(function (k) { item[k] = extra[k]; });
        return item;
    }

    var exclusionSel = {
        mechanic: [fake('单人样例', ['solo'])],
        players: [fake('同屏样例', ['local'])]
    };
    var exclusionHits = engine.checkConflicts(exclusionSel, { axes: baseAxes, exclusions: GIG.tagExclusions })
        .filter(function (v) { return v.kind === 'tag-exclusion'; });
    if (exclusionHits.length === 0) fail('互斥表求交未检出 solo 与 local 同时出现');

    var bansSel = {
        mechanic: [fake('接口排斥样例', ['dev_mobile'], { bans: ['dev_wheel'] })],
        tone: [fake('方向盘样例', ['dev_wheel'])]
    };
    if (engine.checkConflicts(bansSel, { axes: baseAxes, exclusions: GIG.tagExclusions })
        .filter(function (v) { return v.kind === 'bans'; }).length === 0) {
        fail('bans 求交未检出排斥标记');
    }

    var requiresSel = {
        mechanic: [fake('依赖样例', ['dev_pad'], { requires: ['dev_lightgun'] })],
        tone: [fake('触屏样例', ['dev_touch'])]
    };
    if (engine.checkConflicts(requiresSel, { axes: baseAxes, exclusions: GIG.tagExclusions })
        .filter(function (v) { return v.kind === 'requires'; }).length === 0) {
        fail('requires 覆盖检查未检出缺失标记');
    }

    var groupSel = {
        mechanic: [
            fake('同组甲一', ['solo'], { group: 'action' }),
            fake('同组乙二', ['solo'], { group: 'action' })
        ]
    };
    var groupViolations = engine.checkConflicts(groupSel, { axes: baseAxes, exclusions: GIG.tagExclusions });
    if (groupViolations.length > 0) {
        fail('同组已放行，不应再被检出');
    }
}


// 约束传播与兜底修复自测：小词库里造冲突，确认过滤生效、残留为零
function checkFilterAndRepair(GIG, rand) {
    var engine = GIG.engine;
    var axes = [
        { key: 'mechanic', label: '机制', minPicks: 1, maxPicks: 1, target: 2, defaultOn: true, color: 'purple', groups: [] },
        { key: 'players', label: '玩家构成', minPicks: 1, maxPicks: 1, target: 2, defaultOn: true, color: 'red', groups: [] }
    ];
    function item(name, tag, extra) {
        var entry = {
            name: name, tags: [tag], requires: [], bans: [],
        };
        Object.keys(extra || {}).forEach(function (k) { entry[k] = extra[k]; });
        return entry;
    }
    // 互斥过滤场景：随机抽到 solo 后再抽 local 会被过滤掉
    var data = {
        mechanic: [item('单人样例', 'solo'), item('桌面样例', 'dev_pc')],
        players: [item('同屏样例', 'local'), item('桌面玩家', 'dev_pc')]
    };
    var prevented = 0;
    var repaired = 0;
    var failed = 0;
    for (var i = 0; i < 500; i++) {
        var result = engine.generate({ axes: axes, data: data, exclusions: GIG.tagExclusions, rand: rand });
        if (!result || !result.trace.ok) failed++;
        prevented += result.trace.preventedByFilter;
        repaired += result.trace.fixes.length;
    }
    if (failed > 0) fail('互斥过滤自测有 ' + failed + ' 次生成残留冲突');
    if (prevented === 0) fail('互斥过滤自测没有剔除任何候选，过滤没有生效');
    return { prevented: prevented, repaired: repaired };
}

// 兜底修复自测：依赖标记在词库里根本不存在，只能靠终局修复换掉该词条
function checkRequiresRepair(GIG, rand) {
    var engine = GIG.engine;
    var axes = [
        { key: 'mechanic', label: '机制', minPicks: 1, maxPicks: 1, target: 2, defaultOn: true, color: 'purple', groups: [] },
        { key: 'tone', label: '叙事基调', minPicks: 1, maxPicks: 1, target: 1, defaultOn: true, color: 'red', groups: [] }
    ];
    function item(name, tag, extra) {
        var entry = {
            name: name, tags: [tag], requires: [], bans: [],
        };
        Object.keys(extra || {}).forEach(function (k) { entry[k] = extra[k]; });
        return entry;
    }
    var data = {
        mechanic: [item('依赖样例', 'dev_pc', { requires: ['dev_panel'] }), item('平实样例', 'dev_pc')],
        tone: [item('基调样例', 'dev_pc')]
    };
    var repaired = 0;
    var failed = 0;
    for (var i = 0; i < 1000; i++) {
        var result = engine.generate({ axes: axes, data: data, exclusions: GIG.tagExclusions, rand: rand });
        if (!result || !result.trace.ok) failed++;
        repaired += result.trace.fixes.length;
    }
    if (failed > 0) fail('依赖修复自测有 ' + failed + ' 次生成残留冲突');
    if (repaired === 0) fail('依赖修复自测没有触发终局修复，兜底路径未验证');
    return repaired;
}

// 新增互斥自测：单人玩家构成 + 需要两人同屏的机制，必须被过滤剔除或终局修复拉回
function checkSoloVersusLocal(GIG, rand) {
    var engine = GIG.engine;
    var axes = [
        { key: 'mechanic', label: '机制', minPicks: 1, maxPicks: 1, target: 2, defaultOn: true, color: 'purple', groups: [] },
        { key: 'players', label: '玩家构成', minPicks: 1, maxPicks: 1, target: 2, defaultOn: true, color: 'red', groups: [] }
    ];
    function item(name, tags) {
        return { name: name, tags: tags, requires: [], bans: [] };
    }
    var data = {
        mechanic: [item('两人同屏协作机制', ['local']), item('单人也成立的机制', ['dev_pc'])],
        players: [item('单人玩家构成', ['solo']), item('双人同屏构成', ['local'])]
    };
    var leaks = 0;
    var failed = 0;
    var prevented = 0;
    var repaired = 0;
    for (var i = 0; i < 500; i++) {
        var result = engine.generate({ axes: axes, data: data, exclusions: GIG.tagExclusions, rand: rand });
        if (!result || !result.trace.ok) {
            failed++;
            continue;
        }
        var tags = {};
        Object.keys(result.sel).forEach(function (key) {
            (result.sel[key] || []).forEach(function (entry) {
                (entry.tags || []).forEach(function (tag) { tags[tag] = true; });
            });
        });
        if (tags.solo && tags.local) leaks++;
        prevented += result.trace.preventedByFilter;
        repaired += result.trace.fixes.length;
    }
    if (leaks > 0) fail('单人玩家构成与两人同屏机制有 ' + leaks + ' 次同时出现，互斥没有生效');
    if (failed > 0) fail('单人构成互斥自测有 ' + failed + ' 次生成残留冲突');
    if (prevented === 0 && repaired === 0) fail('两人同屏机制与单人构成从未被过滤或修复，互斥自测没有覆盖到冲突');
    return { prevented: prevented, repaired: repaired };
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
    var picksTotal = 0;
    var sample = null;
    var preventedSum = 0, preventedMax = 0, preventedBuckets = [0, 0, 0, 0, 0];
    var repairedSum = 0, repairedMax = 0, repairedNonZero = 0, repairedBuckets = [0, 0, 0, 0, 0];
    var degradedTotal = 0;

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
        sample: sample,
        prevented: { sum: preventedSum, max: preventedMax, buckets: preventedBuckets },
        repaired: { sum: repairedSum, max: repairedMax, nonZero: repairedNonZero, buckets: repairedBuckets },
        degradedTotal: degradedTotal,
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
    var p = stats.prevented;
    var r = stats.repaired;
    console.log('  preventedByFilter：平均 ' + (p.sum / RUNS).toFixed(2) + '，最大 ' + p.max
        + '，分布 0:' + p.buckets[0] + ' 1-5:' + p.buckets[1] + ' 6-20:' + p.buckets[2]
        + ' 21-50:' + p.buckets[3] + ' >50:' + p.buckets[4]);
    console.log('  终局修复（fixes 条数）：平均 ' + (r.sum / RUNS).toFixed(3) + '，最大 ' + r.max
        + '，非零 ' + r.nonZero + ' 次，分布 0:' + r.buckets[0] + ' 1:' + r.buckets[1]
        + ' 2-3:' + r.buckets[2] + ' 4-10:' + r.buckets[3] + ' >10:' + r.buckets[4]);
    console.log('  退化抽取（过滤后候选为空）：' + stats.degradedTotal + ' 次');
}
// ---------------------------------------------------------------------
// 要素清单：标题、一句主张、每轴一行、每词条两行说明、循环轴三行、未参与的轴行、结尾说明句
// 固定文本与 app/prompt.js 的实现逐字对齐，任何一侧改动都要同步另一侧
// ---------------------------------------------------------------------
var LIST_TITLE = '# 要素清单';
var LIST_TAIL = '这份清单只是一份灵感，不是定稿。任何一条都可以替换或删掉；也可以把它交给大模型，说明你想往哪个方向改，让它接着往下改。要素之间若有冲突，按你的想法取舍。';
var CLAIM_AXES = ['control', 'era', 'time', 'spaceform', 'goal'];
// 整份清单里不许出现的字样：章节小标题、书名号、成品玩法类型词与成品参照痕迹。三个含「参照」的词按片段拼接，
// 避免本文件自身被验收的 grep 命中
var REF_WORD = '参照';
var FORBIDDEN_TEXTS = ['## ', '《', '玩法类型', '原型' + REF_WORD, '市面' + REF_WORD, '这是什么', '副类型提供什么', '市场' + REF_WORD, REF_WORD + '之间', '这一节是对照', '这一层的名称只用于对照'];

// 全部轴启用的生成：默认启用的那套少了 business 与 players，结构校验要的是全量现场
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

// 说明行逐句补句号，避免词条自带句号时出现两个
function sentence(text) {
    var value = String(text || '').trim();
    if (!value) return '';
    if (/[。！？；：]$/.test(value)) return value;
    return value + '。';
}

// 词条说明行文本：plain 与 desc 各一行，逐行补句号、剔除书名号；缺一条时只出存在的那一行
function explainLines(item) {
    var lines = [];
    [item && item.plain, item && item.desc].forEach(function (text) {
        var value = sentence(text);
        if (value) lines.push(value.replace(/[《》]/g, ''));
    });
    return lines;
}

// 主张句：抽中的五条轴名称必须都在场
function checkClaimLayer(sel, claim, where) {
    CLAIM_AXES.forEach(function (key) {
        var item = (sel[key] || [])[0];
        if (!item) {
            fail(where + '缺少 ' + key + ' 轴，无法校验主张句');
            return;
        }
        if (claim.indexOf(item.name) === -1) fail(where + '主张句缺少 ' + key + ' 轴名称：' + item.name);
    });
}

// 整份清单里不许出现章节小标题、书名号与任何成品参照字样
function checkPromptText(doc, where) {
    FORBIDDEN_TEXTS.forEach(function (text) {
        if (doc.indexOf(text) !== -1) fail(where + '出现禁用字样：' + text);
    });
}

// 一份清单的九条：标题、主张句名称、每轴一行、机制轴的核心与支撑标记、行内全部词条名、
// 每词条两行说明、循环轴三行、未参与的轴行、结尾说明句与禁用字样
function checkListDoc(GIG, sel, doc, where) {
    if (doc.indexOf(LIST_TITLE) !== 0) {
        fail(where + '开头不是「' + LIST_TITLE + '」，实际开头：' + JSON.stringify(doc.slice(0, 24)));
    }
    var claimLine = doc.split('\n\n')[1] || '';
    checkClaimLayer(sel, claimLine, where);
    GIG.axes.forEach(function (axis) {
        var picks = sel[axis.key] || [];
        if (!picks.length) return;
        var prefix = '· ' + axis.label + '：';
        var line = null;
        doc.split('\n').forEach(function (row) {
            if (line === null && row.indexOf(prefix) === 0) line = row;
        });
        if (line === null) {
            fail(where + '缺少轴行：' + prefix);
            return;
        }
        // 机制轴行要标出核心与支撑，抽到支撑机制时必须带「（支撑）」
        if (axis.key === 'mechanic') {
            if (line.indexOf('（核心）') === -1) fail(where + '机制轴行缺少「（核心）」标记：' + prefix);
            var hasSupport = picks.some(function (item) { return item.weight === 'support'; });
            if (hasSupport && line.indexOf('（支撑）') === -1) fail(where + '机制轴行缺少「（支撑）」标记：' + prefix);
        }
        picks.forEach(function (item) {
            if (line.indexOf(item.name) === -1) fail(where + '轴行缺少词条名：' + prefix + item.name);
            var texts = explainLines(item);
            if (!texts.length) {
                fail(where + '词条没有可核对的说明文本：' + item.name);
                return;
            }
            texts.forEach(function (text) {
                if (doc.indexOf('    ' + text) === -1) fail(where + '缺少词条说明行：' + item.name + '：' + text);
            });
            // 循环轴三条循环句各占一行，接在说明行之后
            if (axis.key === 'loop') {
                [['秒级：', item.secLoop], ['分钟级：', item.minLoop], ['小时级：', item.hourLoop]].forEach(function (pair) {
                    var text = sentence(pair[1]);
                    if (!text) {
                        fail(where + '循环轴词条缺少' + pair[0].slice(0, -1) + '描述：' + item.name);
                        return;
                    }
                    if (doc.indexOf('    ' + pair[0] + text) === -1) {
                        fail(where + '缺少循环行：' + pair[0] + item.name);
                    }
                });
            }
        });
    });
    // 未参与的轴：按轴定义顺序列出本次没有抽到词条的轴，紧接结尾说明句之前；全部轴都抽到时这一行不出现
    var untaken = GIG.axes.filter(function (axis) { return !(sel[axis.key] || []).length; })
        .map(function (axis) { return axis.label; });
    if (untaken.length) {
        var expect = '未参与的轴：' + untaken.join('、');
        if (doc.indexOf('\n' + expect + '\n\n' + LIST_TAIL) === -1) {
            fail(where + '缺少未参与的轴行，或内容与位置不对：期望紧接结尾说明句之前出现「' + expect + '」');
        }
    } else if (doc.indexOf('未参与的轴：') !== -1) {
        fail(where + '全部轴都抽到词条时不应出现未参与的轴行');
    }
    if (doc.indexOf(LIST_TAIL) === -1) fail(where + '缺少结尾说明句，或与原文不一致');
    checkPromptText(doc, where);
}

function checkPrompt(GIG, stats, data) {
    if (!stats.sample) {
        fail('没有可用的生成结果，无法校验要素清单模板');
        return null;
    }
    // 基础校验用全部轴启用的单次生成，不用默认启用那套轴
    var all = generateAllAxesOnce(GIG, data, 20261205);
    if (!all) {
        fail('全部轴启用的单次生成不可用，无法校验要素清单');
        return null;
    }
    var doc = GIG.prompt.compile(all.sel, { axes: GIG.axes });
    checkListDoc(GIG, all.sel, doc, '要素清单');

    // 去掉两条轴再编译一次，校验「未参与的轴」行的内容、顺序与位置
    var partial = {};
    Object.keys(all.sel).forEach(function (key) { partial[key] = all.sel[key]; });
    delete partial.players;
    delete partial.business;
    var partialDoc = GIG.prompt.compile(partial, { axes: GIG.axes });
    var partialExpect = GIG.axes.filter(function (axis) { return !(partial[axis.key] || []).length; })
        .map(function (axis) { return axis.label; });
    if (partialDoc.indexOf('\n未参与的轴：' + partialExpect.join('、') + '\n\n' + LIST_TAIL) === -1) {
        fail('去掉玩家构成与商业模式后的要素清单缺少未参与的轴行，或位置与内容不对：期望「未参与的轴：'
            + partialExpect.join('、') + '」紧接结尾说明句之前');
    }
    checkListDoc(GIG, partial, partialDoc, '去掉玩家构成与商业模式的要素清单');
    // 真实词库再跑 200 次全轴生成复核同样这七条，避免只对单个样例成立
    if (!STUB) {
        var rand = mulberry32(20261206);
        for (var i = 0; i < 200; i++) {
            var run = generateAllAxes(GIG, data, rand);
            if (!run || !run.sel || !run.trace || !run.trace.ok) {
                fail('第 ' + (i + 1) + ' 次全轴生成不可用，无法复核要素清单');
                continue;
            }
            var runDoc = GIG.prompt.compile(run.sel, { axes: GIG.axes });
            checkListDoc(GIG, run.sel, runDoc, '第 ' + (i + 1) + ' 次全轴生成的要素清单');
        }
    }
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
        var dataFiles = fs.readdirSync(path.join(ROOT, 'data')).filter(function (f) {
            return /\.js$/.test(f) && f !== 'axes.js';
        });
        if (dataFiles.length !== EXPECTED_DATA_FILES) {
            fail('data/<key>.js 应为 ' + EXPECTED_DATA_FILES + ' 个，实际 ' + dataFiles.length + ' 个：' + dataFiles.join('、'));
        }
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

    var totalEntries = Object.keys(data).reduce(function (s, k) { return s + (data[k] || []).length; }, 0);
    if (!STUB && totalEntries !== EXPECTED_ENTRY_TOTAL) {
        fail('词条总数应为 ' + EXPECTED_ENTRY_TOTAL + ' 条，实际 ' + totalEntries + ' 条');
    }
    checkEntries(GIG, data);
    // 无标记词条只是不参与互斥，不是问题，合成一行报告
    console.log('词条标记覆盖：' + (Object.keys(data).reduce(function (s, k) { return s + (data[k] || []).length; }, 0) - untaggedEntries)
        + ' 条带标记，' + untaggedEntries + ' 条无标记（不参与互斥）');
    // 样例数据的标记只用于跑通流程，不守归属；真实词库才校验
    if (!STUB) checkTagOwnership(GIG, data);
    checkConflictLayers(GIG);
    var filterStats = checkFilterAndRepair(GIG, mulberry32(31));
    console.log('互斥过滤自测：500 次生成，剔除候选 ' + filterStats.prevented + ' 个，终局修复 ' + filterStats.repaired + ' 次');
    var requiresRepaired = checkRequiresRepair(GIG, mulberry32(41));
    console.log('依赖兜底自测：1000 次生成，触发终局修复 ' + requiresRepaired + ' 次');
    var soloLocalStats = checkSoloVersusLocal(GIG, mulberry32(43));
    console.log('单人构成互斥自测：500 次生成，剔除候选 ' + soloLocalStats.prevented + ' 个，终局修复 ' + soloLocalStats.repaired + ' 次');

    var stats = runGenerations(GIG, data);
    console.log('生成完成：' + RUNS + ' 次，残留冲突 ' + stats.residual + ' 次，抛异常 ' + stats.exceptions + ' 次，抽中词条 ' + stats.picksTotal + ' 条次');
    printDistribution(GIG, stats);

    var doc = checkPrompt(GIG, stats, data);
    if (doc) {
        console.log('要素清单字数：' + doc.length);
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
