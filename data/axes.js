// 轴定义与抽取顺序。标记体系已从契约移除，保留空结构只为旧调用不报错。
// 契约见 docs/schema.md。浏览器直接引入，node 可 require。
window.GIG = window.GIG || {};
window.GIG.data = window.GIG.data || {};

// 六张卡：世界、机制、转折、目标、失败、风格。每卡一组，每组抽一条，合计四百八十条。
(function () {
    var GIG = window.GIG;

    // ---------------------------------------------------------------------
    // 六条轴、六个组。layer 取值 play / world，界面按层取色条与层徽标；
    // role 取值 skeleton / flavor，界面按作用层分两组折叠。
    // minPicks / maxPicks 等于本轴各组 picks 之和；target 等于各组 target 之和。
    // groups 每条给 id、label、picks、target。
    // ---------------------------------------------------------------------
    var AXES = [
        {
            key: 'world', label: '题材', layer: 'world', role: 'flavor',
            minPicks: 1, maxPicks: 1, target: 80, defaultOn: true, color: 'blue',
            hint: '时代、场所与玩家处的处境，一句话交代清楚',
            groups: [
                { id: 'world', label: '题材', picks: 1, target: 80 }
            ]
        },
        {
            key: 'mechanic', label: '机制', layer: 'play', role: 'skeleton',
            minPicks: 1, maxPicks: 1, target: 80, defaultOn: true, color: 'cyan',
            hint: '玩家反复做的动作与操作对象',
            groups: [
                { id: 'mechanic', label: '机制', picks: 1, target: 80 }
            ]
        },
        {
            key: 'twist', label: '转折', layer: 'play', role: 'skeleton',
            minPicks: 1, maxPicks: 1, target: 80, defaultOn: true, color: 'red',
            hint: '改变玩法的一条规则或反常识设定',
            groups: [
                { id: 'twist', label: '转折', picks: 1, target: 80 }
            ]
        },
        {
            key: 'goal', label: '目标', layer: 'play', role: 'skeleton',
            minPicks: 1, maxPicks: 1, target: 80, defaultOn: true, color: 'green',
            hint: '做到什么算成功',
            groups: [
                { id: 'goal', label: '目标', picks: 1, target: 80 }
            ]
        },
        {
            key: 'failure', label: '失败', layer: 'play', role: 'skeleton',
            minPicks: 1, maxPicks: 1, target: 80, defaultOn: true, color: 'purple',
            hint: '失手失去什么，能不能拿回',
            groups: [
                { id: 'failure', label: '失败', picks: 1, target: 80 }
            ]
        },
        {
            key: 'style', label: '风格', layer: 'world', role: 'flavor',
            minPicks: 1, maxPicks: 1, target: 80, defaultOn: true, color: 'yellow',
            hint: '画面与声音的呈现方式',
            groups: [
                { id: 'style', label: '风格', picks: 1, target: 80 }
            ]
        }
    ];

    var LAYERS = [
        { id: 'play', label: '玩法', hint: '决定游戏怎么玩' },
        { id: 'world', label: '世界', hint: '决定游戏讲什么' }
    ];

    // ---------------------------------------------------------------------
    // 抽取顺序。六卡按因果链排：先交代处境，再定动作，再加规则，最后定胜负与呈现。
    // 本方案不用标记，顺序只影响抽中词条的 bans 传播方向。
    // ---------------------------------------------------------------------
    var DRAW_ORDER = [
        'world', 'mechanic', 'twist', 'goal', 'failure', 'style'
    ];

    // ---------------------------------------------------------------------
    // 标记词表与互斥表已从契约移除。以下空结构只为旧代码调用不报错，新库不使用。
    // 不相容由词条自带的 bans 表达，写法见 docs/schema.md。
    // ---------------------------------------------------------------------
    var TAG_VOCAB = [];
    var TAG_SET = {};
    var TAG_LABELS = {};
    var TAG_EXCLUSIONS = [];
    var TAG_EXCLUSION_REASONS = {};

    function isValidTag(tag) {
        return Object.prototype.hasOwnProperty.call(TAG_SET, tag);
    }

    // 返回标记相关字段的问题清单，空数组表示通过
    function validateTags(item) {
        var problems = [];
        if (!item || typeof item !== 'object') return ['词条不是对象'];
        var list = item.tags;
        if (list !== undefined) {
            if (!Array.isArray(list)) {
                problems.push('tags 不是数组');
            } else {
                list.forEach(function (t) {
                    if (!isValidTag(t)) problems.push('未知标记 tags：' + t);
                });
            }
        }
        ['requires', 'bans'].forEach(function (field) {
            var arr = item[field];
            if (arr === undefined) return;
            if (!Array.isArray(arr)) {
                problems.push(field + ' 不是数组');
            }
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
    GIG.drawOrder = DRAW_ORDER;
    GIG.tagVocab = TAG_VOCAB;
    GIG.tagSet = TAG_SET;
    GIG.tagLabels = TAG_LABELS;
    GIG.tagExclusions = TAG_EXCLUSIONS;
    GIG.tagExclusionReasons = TAG_EXCLUSION_REASONS;
    GIG.isValidTag = isValidTag;
    GIG.validateTags = validateTags;
    GIG.getAxis = getAxis;
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = window.GIG.axes;
}
