// 轴定义、标记词表、互斥表、属性取值表。
// 契约见 docs/schema.md。浏览器直接引入，node 可 require。
window.GIG = window.GIG || {};
window.GIG.data = window.GIG.data || {};

// 时间结构与空间形态已升成独立轴，不再用标记表达；对应标记族与互斥对已删除。
(function () {
    var GIG = window.GIG;

    // ---------------------------------------------------------------------
    // 二十四条轴。layer 取值 play / world / look / limit，界面按层折叠。
    // minPicks / maxPicks 决定本轴一次抽几条；target 是本轴的目标词条数。
    // ---------------------------------------------------------------------
    var AXES = [
        {
            key: 'genre', label: '玩法类型', layer: 'play',
            minPicks: 1, maxPicks: 2, target: 65, defaultOn: true, color: 'purple',
            hint: '这款游戏的核心玩法类型是什么，抽两条时按主副分工',
            groups: [
                { id: 'action', label: '动作与格斗' },
                { id: 'shooter', label: '射击' },
                { id: 'platformer', label: '平台跳跃' },
                { id: 'rpg', label: '角色扮演' },
                { id: 'management', label: '模拟经营与建造' },
                { id: 'puzzle', label: '解谜' },
                { id: 'stealth', label: '潜行与生存' },
                { id: 'sports', label: '竞速与体育' },
                { id: 'party', label: '休闲派对与节奏' },
                { id: 'narrative', label: '叙事与互动' },
                { id: 'strategy', label: '策略与战棋' },
                { id: 'cardtable', label: '牌桌与推理' },
                { id: 'multiplayer', label: '联机对抗与协作' },
                { id: 'life_sim', label: '生活模拟与养成' }
            ]
        },
        {
            key: 'time', label: '时间结构', layer: 'play',
            minPicks: 1, maxPicks: 1, target: 5, defaultOn: true, color: 'cyan',
            hint: '时间怎么推进：连续、轮流还是有停顿，独立于玩法类型抽取',
            groups: []
        },
        {
            key: 'spaceform', label: '空间形态', layer: 'look',
            minPicks: 1, maxPicks: 1, target: 6, defaultOn: true, color: 'cyan',
            hint: '画面用什么空间形式呈现：俯视、横版、等距、第一人称、第三人称还是抽象界面',
            groups: []
        },
        {
            key: 'mechanic', label: '机制', layer: 'play',
            minPicks: 2, maxPicks: 3, target: 202, defaultOn: true, color: 'cyan',
            hint: '玩家反复执行哪些具体机制动作，至少一条核心机制',
            groups: [
                { id: 'movement', label: '移动与操作' },
                { id: 'combat', label: '战斗与伤害' },
                { id: 'economy', label: '资源与经济' },
                { id: 'growth', label: '成长与构筑' },
                { id: 'time', label: '时间与回合' },
                { id: 'space', label: '空间与关卡交互' },
                { id: 'social', label: '社交与多人' },
                { id: 'info', label: '信息与认知' }
            ]
        },
        {
            key: 'loop', label: '循环与节奏结构', layer: 'play',
            minPicks: 1, maxPicks: 1, target: 17, defaultOn: true, color: 'cyan',
            hint: '一局之内按什么节奏循环，秒级、分钟级、小时级各做什么',
            groups: []
        },
        {
            key: 'goal', label: '目标与成长', layer: 'play',
            minPicks: 1, maxPicks: 1, target: 20, defaultOn: true, color: 'green',
            hint: '玩家为什么继续玩下去，胜负条件与长期成长是什么',
            groups: []
        },
        {
            key: 'level', label: '地图与关卡结构', layer: 'play',
            minPicks: 1, maxPicks: 1, target: 20, defaultOn: true, color: 'cyan',
            hint: '空间如何组织，关卡怎样串联与推进',
            groups: []
        },
        {
            key: 'control', label: '操控粒度', layer: 'play',
            minPicks: 1, maxPicks: 1, target: 16, defaultOn: true, color: 'green',
            hint: '玩家在游戏里主要操作什么，是一个具体角色、一队单位、一套系统，还是不操作任何对象',
            groups: []
        },
        {
            key: 'players', label: '玩家构成', layer: 'play',
            minPicks: 1, maxPicks: 1, target: 15, defaultOn: false, color: 'cyan',
            hint: '谁和谁一起玩，联机形态是什么',
            groups: []
        },
        {
            key: 'era', label: '时代与场景', layer: 'world',
            minPicks: 1, maxPicks: 1, target: 40, defaultOn: true, color: 'blue',
            hint: '故事发生在什么时代、什么地貌与场所',
            groups: []
        },
        {
            key: 'subject', label: '题材', layer: 'world',
            minPicks: 1, maxPicks: 1, target: 75, defaultOn: true, color: 'blue',
            hint: '题材聚焦于什么对象、行业或领域',
            groups: []
        },
        {
            key: 'hook', label: '故事钩子', layer: 'world',
            minPicks: 1, maxPicks: 1, target: 36, defaultOn: true, color: 'yellow',
            hint: '用一句什么钩子让玩家想知道后面发生什么',
            groups: []
        },
        {
            key: 'cast', label: '角色阵容', layer: 'world',
            minPicks: 1, maxPicks: 1, target: 30, defaultOn: true, color: 'yellow',
            hint: '玩家与谁打交道，角色的构成与关系是什么',
            groups: []
        },
        {
            key: 'view', label: '视角与空间', layer: 'look',
            minPicks: 1, maxPicks: 1, target: 20, defaultOn: true, color: 'cyan',
            hint: '镜头以什么视角呈现空间，玩家看到什么',
            groups: []
        },
        {
            key: 'art', label: '美术风格', layer: 'look',
            minPicks: 1, maxPicks: 1, target: 40, defaultOn: true, color: 'green',
            hint: '画面用什么美术工序与视觉语言',
            groups: []
        },
        {
            key: 'audio', label: '音频与配乐', layer: 'look',
            minPicks: 1, maxPicks: 1, target: 15, defaultOn: true, color: 'red',
            hint: '声音与配乐是什么质感，怎么配合操作反馈',
            groups: []
        },
        {
            key: 'tone', label: '叙事基调', layer: 'look',
            minPicks: 1, maxPicks: 1, target: 29, defaultOn: true, color: 'red',
            hint: '叙事情绪的基调是什么，事件反馈该带什么情绪',
            groups: []
        },
        {
            key: 'limit', label: '创作限制', layer: 'limit',
            minPicks: 1, maxPicks: 1, target: 70, defaultOn: true, color: 'yellow',
            hint: '主动给自己加一条创作约束，逼出取舍',
            groups: []
        },
        {
            key: 'platform', label: '运行平台', layer: 'limit',
            minPicks: 1, maxPicks: 1, target: 12, defaultOn: true, color: 'blue',
            hint: '游戏跑在什么设备上，性能与屏幕边界是什么',
            groups: []
        },
        {
            key: 'input', label: '输入方式', layer: 'limit',
            minPicks: 1, maxPicks: 1, target: 12, defaultOn: true, color: 'blue',
            hint: '玩家用什么设备与操作方式驱动游戏',
            groups: []
        },
        {
            key: 'scope', label: '体量', layer: 'limit',
            minPicks: 1, maxPicks: 1, target: 8, defaultOn: true, color: 'purple',
            hint: '团队做多大体量，单局与通关各多长',
            groups: []
        },
        {
            key: 'business', label: '商业模式', layer: 'limit',
            minPicks: 1, maxPicks: 1, target: 12, defaultOn: false, color: 'purple',
            hint: '怎么收费、怎么运营，玩家付出什么',
            groups: []
        },
        {
            key: 'fun', label: '乐趣类型', layer: 'limit',
            minPicks: 1, maxPicks: 1, target: 9, defaultOn: true, color: 'green',
            hint: '乐趣的主要来源是什么，玩家为什么觉得爽',
            groups: []
        },
        {
            key: 'audience', label: '目标受众', layer: 'limit',
            minPicks: 1, maxPicks: 1, target: 12, defaultOn: true, color: 'red',
            hint: '做给谁玩，他们的经验与耐心到什么程度',
            groups: []
        }
    ];

    var LAYERS = [
        { id: 'play', label: '玩法', hint: '决定游戏怎么玩' },
        { id: 'world', label: '世界', hint: '决定游戏讲什么' },
        { id: 'look', label: '表现', hint: '决定游戏看起来怎么样' },
        { id: 'limit', label: '约束', hint: '决定做的边界与取舍' }
    ];

    // ---------------------------------------------------------------------
    // 标记词表。按族分组，tags / requires / bans 只能从这里取值。
    // ---------------------------------------------------------------------
    var TAG_VOCAB = [
        { id: 'scale_of_content', label: '内容尺度', tags: [
            { tag: 'cozy', label: '治愈' },
            { tag: 'grim', label: '冷峻' },
            { tag: 'horror', label: '恐怖' },
            { tag: 'comedy', label: '喜剧' },
            { tag: 'tragic', label: '悲剧' },
            { tag: 'epic', label: '史诗' }
        ] },
        { id: 'operation', label: '操作强度', tags: [
            { tag: 'twitch', label: '毫秒级' },
            { tag: 'fast', label: '秒级反应' },
            { tag: 'tactical', label: '需要规划' },
            { tag: 'idle', label: '可挂机' }
        ] },
        { id: 'social', label: '社交形态', tags: [
            { tag: 'solo', label: '单人' },
            { tag: 'local', label: '同屏' },
            { tag: 'online', label: '联机' },
            { tag: 'competitive', label: '对抗' },
            { tag: 'async', label: '异步' }
        ] },
        { id: 'production', label: '生产规模', tags: [
            { tag: 'micro', label: '一人一周' },
            { tag: 'small', label: '一人一月' },
            { tag: 'medium', label: '小队半年' },
            { tag: 'large', label: '团队一年以上' }
        ] },
        // 设备形态：平台自带设备标记，输入用 bans 反向排斥。不标 singleValue，「双端同步存档」跨设备。
        { id: 'device', label: '设备形态', tags: [
            { tag: 'dev_pc', label: '桌面与网页' },
            { tag: 'dev_console', label: '主机与街机' },
            { tag: 'dev_mobile', label: '手机与掌上' },
            { tag: 'dev_vr', label: '虚拟现实' }
        ] }
    ];

    var TAG_SET = {};
    var TAG_LABELS = {};
    TAG_VOCAB.forEach(function (family) {
        family.tags.forEach(function (t) {
            TAG_SET[t.tag] = family.id;
            TAG_LABELS[t.tag] = t.label;
        });
    });

    // ---------------------------------------------------------------------
    // 标记互斥表。每条都要有理由，理由集中在 TAG_EXCLUSION_REASONS。
    // 词条只声明自己带哪些标记，通用互斥由本表决定。
    // ---------------------------------------------------------------------
    var TAG_EXCLUSIONS = [

        ['solo', 'online'],
        ['solo', 'competitive'],
        ['solo', 'async'],
        ['solo', 'local'],


        ['micro', 'large'],
        ['micro', 'medium']
    ];

    var TAG_EXCLUSION_REASONS = {
        'solo|online': '单人体验与联机大厅要求的进度节奏不同',
        'solo|competitive': '单人体验没有对手，对抗需要第二名玩家',
        'solo|async': '单人体验没有别人留下的状态',
        'local|solo': '同屏合作要求第二名玩家同时在场，单人体验里没有同桌的另一个人',
        'micro|large': '一人一周与团队一年以上是互斥的生产规模',
        'medium|micro': '一人一周与小队半年是互斥的生产规模，同一作品只有一个体量口径'
    };

    // 理由表的键统一成字典序，查询方只需 pair.slice().sort().join('|')
    var NORMALIZED_REASONS = {};
    Object.keys(TAG_EXCLUSION_REASONS).forEach(function (key) {
        NORMALIZED_REASONS[key.split('|').sort().join('|')] = TAG_EXCLUSION_REASONS[key];
    });
    TAG_EXCLUSION_REASONS = NORMALIZED_REASONS;

    // ---------------------------------------------------------------------
    // 五个亲和度属性的允许取值。词条的这五个字段必须落在表内。
    // ---------------------------------------------------------------------
    var ATTRIBUTE_VALUES = {
        pace: ['快', '中', '慢'],
        tone: ['严肃', '黑暗', '悬疑', '轻松', '荒诞', '热血', '压抑', '温暖'],
        combat: ['战斗', '非战斗', '策略', '潜行'],
        space: ['平面2D', '立体3D', '网格', '界面', '文字'],
        scale: ['微观个体', '小队', '宏观建造']
    };

    var ATTRIBUTE_KEYS = ['pace', 'tone', 'combat', 'space', 'scale'];

    // 返回该属性取值是否合法
    function isValidAttribute(name, value) {
        var allowed = ATTRIBUTE_VALUES[name];
        return Array.isArray(allowed) && allowed.indexOf(value) !== -1;
    }

    // 返回词条五属性的问题清单，空数组表示通过
    function validateAttributes(item) {
        var problems = [];
        if (!item || typeof item !== 'object') return ['词条不是对象'];
        ATTRIBUTE_KEYS.forEach(function (name) {
            var value = item[name];
            if (value === undefined || value === null || value === '') {
                problems.push('缺少属性 ' + name);
                return;
            }
            if (Array.isArray(value)) {
                if (value.length === 0) problems.push('属性 ' + name + ' 是空数组');
                value.forEach(function (v) {
                    if (!isValidAttribute(name, v)) problems.push('属性 ' + name + ' 取值非法：' + v);
                });
                return;
            }
            if (!isValidAttribute(name, value)) problems.push('属性 ' + name + ' 取值非法：' + value);
        });
        return problems;
    }

    function isValidTag(tag) {
        return Object.prototype.hasOwnProperty.call(TAG_SET, tag);
    }

    // 返回标记相关字段的问题清单，空数组表示通过
    function validateTags(item) {
        var problems = [];
        if (!item || typeof item !== 'object') return ['词条不是对象'];
        var list = item.tags;
        if (!Array.isArray(list)) {
            problems.push('缺少 tags');
        } else if (list.length > 5) {
            problems.push('tags 超过五个');
        } else {
            list.forEach(function (t) {
                if (!isValidTag(t)) problems.push('未知标记 tags：' + t);
            });
        }
        ['requires', 'bans'].forEach(function (field) {
            var arr = item[field];
            if (arr === undefined) return;
            if (!Array.isArray(arr)) {
                problems.push(field + ' 不是数组');
                return;
            }
            if (arr.length > 2) problems.push(field + ' 超过两个');
            arr.forEach(function (t) {
                if (!isValidTag(t)) problems.push('未知标记 ' + field + '：' + t);
            });
        });
        return problems;
    }

    function getAxis(key) {
        for (var i = 0; i < AXES.length; i++) {
            if (AXES[i].key === key) return AXES[i];
        }
        return null;
    }

    GIG.axes = AXES;
    GIG.layers = LAYERS;
    GIG.tagVocab = TAG_VOCAB;
    GIG.tagSet = TAG_SET;
    GIG.tagLabels = TAG_LABELS;
    GIG.tagExclusions = TAG_EXCLUSIONS;
    GIG.tagExclusionReasons = TAG_EXCLUSION_REASONS;
    GIG.attributeValues = ATTRIBUTE_VALUES;
    GIG.attributeKeys = ATTRIBUTE_KEYS;
    GIG.isValidAttribute = isValidAttribute;
    GIG.isValidTag = isValidTag;
    GIG.validateAttributes = validateAttributes;
    GIG.validateTags = validateTags;
    GIG.getAxis = getAxis;
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = window.GIG.axes;
}
