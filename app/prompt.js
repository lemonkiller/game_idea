// 文档编译：把选中词条排成十三节游戏设计文档——一句话主张、设计支柱、反复动作、核心循环、胜负与重置、阶段、阻力、世界与身份、故事交付、空间、视听、上手难度、范围边界。
// 契约见 docs/schema.md。挂 window.GIG.prompt。
window.GIG = window.GIG || {};

(function () {
    var GIG = window.GIG;

    var TITLE = '# 游戏设计文档';

    // 固定文本，一个字都不改，验收逐字核对
    var TAIL = '本文档是设计起点，强度与技术实现由承接方按体量决定。';
    var RESET = '重置规则：失败后重置一局之内的位置与资源，保留已经学会的规则与已解锁的条目。';
    var MUST = '必须做：上述核心机制、目标与阻力三者在最小空间里先跑通一轮完整循环。';
    var MUSTNOT = '明确不做：清单之外的内容量、美术资产与商业化配置，由承接方按体量决定。';
    var MISSING = '本节要素未参与本次生成。';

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

    // 说明行统一补句号并剔除书名号
    function clean(text) {
        return sentence(text).replace(/[《》]/g, '');
    }

    // 轴列表：优先用 options.axes 的顺序，没传就按 window.GIG.axes
    function axisList(options) {
        if (options && Array.isArray(options.axes)) return options.axes;
        return Array.isArray(GIG.axes) ? GIG.axes : [];
    }

    // 轴的中文名取 label，轴对象没带 label 时回查轴定义
    function axisOf(key, options) {
        var axes = axisList(options);
        for (var i = 0; i < axes.length; i++) {
            if (axes[i] && axes[i].key === key) return axes[i];
        }
        var known = typeof GIG.getAxis === 'function' ? GIG.getAxis(key) : null;
        return known || { key: key };
    }

    function labelOf(key, options) {
        var axis = axisOf(key, options);
        return axis.label || axis.key || '';
    }

    // 一条词条的说明：plain 与 desc 各占一行，逐行补句号并剔除书名号；缺一条时只输出存在的那一行
    function explainLines(item) {
        var lines = [];
        [item && item.plain, item && item.desc].forEach(function (text) {
            var value = clean(text);
            if (value) lines.push(value);
        });
        return lines;
    }

    // 机制轴把核心机制排在支撑机制之前，其余保持抽取结果的原顺序
    function orderedPicks(sel, key) {
        var picks = listOf(sel, key).slice();
        if (key !== 'mechanic') return picks;
        var rank = { core: 0, support: 1 };
        return picks.map(function (item, index) {
            return { item: item, index: index };
        }).sort(function (a, b) {
            var ra = rank[a.item.weight] === undefined ? 2 : rank[a.item.weight];
            var rb = rank[b.item.weight] === undefined ? 2 : rank[b.item.weight];
            if (ra !== rb) return ra - rb;
            return a.index - b.index;
        }).map(function (row) { return row.item; });
    }

    function coreMechanic(sel) {
        var picks = orderedPicks(sel, 'mechanic');
        var core = null;
        picks.forEach(function (item) {
            if (!core && item.weight === 'core') core = item;
        });
        return core || picks[0] || null;
    }

    function supportMechanic(sel) {
        var support = null;
        orderedPicks(sel, 'mechanic').forEach(function (item) {
            if (!support && item.weight === 'support') support = item;
        });
        return support;
    }

    function mechanicMark(item) {
        if (!item) return '';
        if (item.weight === 'core') return '（核心）';
        if (item.weight === 'support') return '（支撑）';
        return '';
    }

    // 主张层：由骨架轴拼成，槽位缺失时删掉对应分句，不补词
    function claimOf(sel) {
        var parts = [];
        var head = [];
        var control = first(sel, 'control');
        var era = first(sel, 'era');
        var time = first(sel, 'time');
        if (control) head.push('玩家操作「' + control.name + '」');
        if (era) head.push('在「' + era.name + '」');
        if (time) head.push('时间按「' + time.name + '」');
        if (head.length) parts.push(head.join('，'));

        var core = coreMechanic(sel);
        if (core) {
            var repeat = '反复做「' + core.name + '」';
            var support = supportMechanic(sel);
            if (support) repeat += '与「' + support.name + '」';
            parts.push(repeat);
        }

        var level = first(sel, 'level');
        if (level) parts.push('空间用「' + level.name + '」');
        var goal = first(sel, 'goal');
        if (goal) parts.push('要做的是「' + goal.name + '」');
        var opposition = first(sel, 'opposition');
        if (opposition) parts.push('要顶住的是「' + opposition.name + '」');
        var stakes = first(sel, 'stakes');
        if (stakes) parts.push('失败会「' + stakes.name + '」');

        if (!parts.length) return '';
        return parts.join('；') + '。';
    }

    // 设计支柱：核心机制、阻力、失败代价三条，各接该词条的 desc
    function pillarLines(sel) {
        var lines = [];
        var core = coreMechanic(sel);
        if (core) lines.push('- 反复做「' + core.name + '」：' + clean(core.desc));
        var opposition = first(sel, 'opposition');
        if (opposition) lines.push('- 顶住「' + opposition.name + '」：' + clean(opposition.desc));
        var stakes = first(sel, 'stakes');
        if (stakes) lines.push('- 失败代价「' + stakes.name + '」：' + clean(stakes.desc));
        return lines;
    }

    // 按轴展开：每条词条一个三级标题，下面缩进 plain 与 desc
    function axisEntries(sel, keys, options) {
        var lines = [];
        var filled = keys.filter(function (key) { return orderedPicks(sel, key).length > 0; });
        var multiAxis = filled.length >= 2;
        keys.forEach(function (key) {
            orderedPicks(sel, key).forEach(function (item) {
                var mark = key === 'mechanic' ? mechanicMark(item) : '';
                var prefix = multiAxis ? labelOf(key, options) + '：' : '';
                lines.push('### ' + prefix + ((item && item.name) || '') + mark);
                explainLines(item).forEach(function (text) {
                    lines.push('    ' + text);
                });
            });
        });
        return lines;
    }

    // 循环轴每条词条缩进五行：plain、desc、秒级、分钟级、小时级
    function loopEntries(sel, options) {
        var lines = [];
        orderedPicks(sel, 'loop').forEach(function (item) {
            lines.push('### ' + ((item && item.name) || ''));
            explainLines(item).forEach(function (text) {
                lines.push('    ' + text);
            });
            [['秒级：', item.secLoop], ['分钟级：', item.minLoop], ['小时级：', item.hourLoop]].forEach(function (pair) {
                lines.push('    ' + pair[0] + clean(pair[1]));
            });
        });
        return lines;
    }

    // 一节的正文：没有抽到词条的节写固定句；节末固定的补充句接在正文之后
    function sectionBody(lines, tailLines) {
        var body = lines && lines.length ? lines.slice() : [MISSING];
        (tailLines || []).forEach(function (text) { body.push(text); });
        return body;
    }

    function compile(sel, options) {
        sel = sel || {};
        options = options || {};

        var axes = axisList(options);
        if (!axes.length) return NO_DATA + '\n';

        var blocks = [];
        var claim = claimOf(sel);
        blocks.push({ name: '一句话主张', lines: sectionBody(claim ? [claim] : []) });
        blocks.push({ name: '设计支柱', lines: sectionBody(pillarLines(sel)) });
        blocks.push({ name: '玩家反复做什么', lines: sectionBody(axisEntries(sel, ['mechanic', 'control', 'time'], options)) });
        blocks.push({ name: '核心循环', lines: sectionBody(loopEntries(sel, options)) });
        blocks.push({ name: '赢、输与重置', lines: sectionBody(axisEntries(sel, ['goal', 'stakes'], options), [RESET]) });
        blocks.push({ name: '阶段性目标', lines: sectionBody(axisEntries(sel, ['stages'], options)) });
        blocks.push({ name: '阻力', lines: sectionBody(axisEntries(sel, ['opposition'], options)) });
        blocks.push({ name: '世界与身份', lines: sectionBody(axisEntries(sel, ['domain', 'era', 'subject', 'avatar', 'cast'], options)) });
        blocks.push({ name: '故事怎么讲', lines: sectionBody(axisEntries(sel, ['hook', 'storydelivery', 'tone'], options)) });
        blocks.push({ name: '空间与关卡', lines: sectionBody(axisEntries(sel, ['level', 'spaceform', 'view'], options)) });
        blocks.push({ name: '看起来与听起来', lines: sectionBody(axisEntries(sel, ['art', 'audio'], options)) });
        blocks.push({ name: '上手与难度', lines: sectionBody(axisEntries(sel, ['curve'], options)) });
        blocks.push({ name: '范围与边界', lines: sectionBody(axisEntries(sel, ['platform', 'input', 'business', 'audience', 'limit'], options), [MUST, MUSTNOT]) });

        var out = [TITLE];
        blocks.forEach(function (block) {
            out.push('');
            out.push('## ' + block.name);
            out.push('');
            block.lines.forEach(function (line) { out.push(line); });
        });
        out.push('');
        out.push(TAIL);
        return out.join('\n') + '\n';
    }

    GIG.prompt = {
        compile: compile,
        TITLE: TITLE,
        TAIL: TAIL,
        RESET: RESET,
        MUST: MUST,
        MUSTNOT: MUSTNOT,
        MISSING: MISSING,
        SECTIONS: ['一句话主张', '设计支柱', '玩家反复做什么', '核心循环', '赢、输与重置', '阶段性目标', '阻力', '世界与身份', '故事怎么讲', '空间与关卡', '看起来与听起来', '上手与难度', '范围与边界']
    };
})();
