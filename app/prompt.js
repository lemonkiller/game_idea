// 提示词编译：把选中词条排成一份要素清单——一句主张、每轴一行要素、结尾一句灵感说明。
// 契约见 docs/schema.md。挂 window.GIG.prompt。
window.GIG = window.GIG || {};

(function () {
    var GIG = window.GIG;

    var TITLE = '# 要素清单';

    // 结尾说明句，固定文本，一个字都不改
    var TAIL = '这份清单只是一份灵感，不是定稿。任何一条都可以替换或删掉；也可以把它交给大模型，说明你想往哪个方向改，让它接着往下改。要素之间若有冲突，按你的想法取舍。';

    // 轴数据缺失时的兜底，整份产物只有这一句
    var NO_DATA = '本次没有可用的轴数据，请检查 data/ 目录。';

    function listOf(sel, key) {
        var value = sel[key];
        if (!value) return [];
        return (Array.isArray(value) ? value : [value]).filter(Boolean);
    }

    function first(sel, key) {
        return listOf(sel, key)[0] || null;
    }

    // 句末补句号，避免词条自带句号时出现两个
    function sentence(text) {
        var value = String(text || '').trim();
        if (!value) return '';
        if (/[。！？；：]$/.test(value)) return value;
        return value + '。';
    }

    // 轴列表：优先用 options.axes 的顺序，没传就按 window.GIG.axes
    function axisList(options) {
        if (options && Array.isArray(options.axes)) return options.axes;
        return Array.isArray(GIG.axes) ? GIG.axes : [];
    }

    // 轴的中文名取 label，轴对象没带 label 时回查轴定义
    function labelOf(axis) {
        if (axis.label) return axis.label;
        var known = axis.key && typeof GIG.getAxis === 'function' ? GIG.getAxis(axis.key) : null;
        return (known && known.label) || axis.key || '';
    }

    // 一条词条的说明：优先 plain；没有 plain 时取 desc 的第一句，结尾补句号
    function explain(item) {
        var text = item.plain;
        if (text) {
            text = sentence(text);
        } else {
            var firstClause = String(item.desc || '').trim().split(/[。，]/)[0];
            text = firstClause ? firstClause + '。' : '';
        }
        // 说明里不许出现书名号
        return text.replace(/[《》]/g, '');
    }

    // 主张层：只放独立抽出的元素，一个成品类型名称都不出现。槽位缺失时删掉对应分句，不补词。
    function claimOf(sel) {
        var mechanics = listOf(sel, 'mechanic');
        var goal = first(sel, 'goal');
        var level = first(sel, 'level');
        var control = first(sel, 'control');
        var era = first(sel, 'era');
        var time = first(sel, 'time');
        var spaceform = first(sel, 'spaceform');
        var view = first(sel, 'view');

        var claim = [];
        var firstClause = [];
        if (control) firstClause.push('玩家操作「' + control.name + '」');
        if (era) firstClause.push('在「' + era.name + '」');
        if (time) firstClause.push('时间按「' + time.name + '」');
        if (spaceform) firstClause.push('画面是「' + spaceform.name + '」');
        if (firstClause.length) claim.push(firstClause.join('，'));

        var coreMechanic = null;
        var supportMechanic = null;
        mechanics.forEach(function (item) {
            if (!coreMechanic && item.weight === 'core') coreMechanic = item;
            if (!supportMechanic && item.weight === 'support') supportMechanic = item;
        });
        if (!coreMechanic) coreMechanic = mechanics[0] || null;
        if (coreMechanic) {
            var repeatClause = '反复做「' + coreMechanic.name + '」';
            if (supportMechanic) repeatClause += '与「' + supportMechanic.name + '」';
            claim.push(repeatClause);
        }

        var placeClause = [];
        if (level) placeClause.push('空间用「' + level.name + '」');
        if (view) placeClause.push('镜头用「' + view.name + '」');
        if (placeClause.length) claim.push(placeClause.join('，'));

        if (goal) claim.push('要做的是「' + goal.name + '」');
        return claim;
    }

    function compile(sel, options) {
        sel = sel || {};
        options = options || {};

        var axes = axisList(options);
        if (!axes.length) return NO_DATA + '\n';

        var blocks = [];
        axes.forEach(function (axis) {
            if (!axis || !axis.key) return;
            var picks = listOf(sel, axis.key);
            if (!picks.length) return;
            var names = picks.map(function (item) { return (item && item.name) || ''; });
            var lines = ['· ' + labelOf(axis) + '：' + names.join('、')];
            picks.forEach(function (item) {
                var text = explain(item || {});
                if (text) lines.push('    ' + text);
            });
            blocks.push(lines.join('\n'));
        });

        var claim = claimOf(sel);
        var out = TITLE + '\n\n';
        if (claim.length) out += claim.join('；') + '。\n\n';
        if (blocks.length) out += blocks.join('\n') + '\n\n';
        out += TAIL + '\n';
        return out;
    }

    GIG.prompt = {
        compile: compile
    };
})();
