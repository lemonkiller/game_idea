// 一段话产物编译：按抽取顺序把六卡抽中的词条压写成一段话，段后接一条问题行与一句固定说明。
// 六卡顺序 world、mechanic、twist、goal、failure、style，契约见 docs/schema.md。
// 挂 window.GIG.prompt。
window.GIG = window.GIG || {};

(function () {
    var GIG = window.GIG;

    // 六卡顺序，与 data/axes.js 的 DRAW_ORDER 一致：先处境，再动作，再加规则，最后定胜负、代价与呈现。
    var ORDER = ['world', 'mechanic', 'twist', 'goal', 'failure', 'style'];

    // 词条缺失时的整份产物，只有这一句
    var NO_DATA = '本次没有可用的词条数据，请检查 data/ 目录。';

    // 问题行前缀，原文不动
    var ASK_PREFIX = '从哪继续想：';
    // 目标卡缺失时的问题主体，原文不动
    var ASK_FALLBACK = '如果把目标换成另一种，这套机制还成立吗';
    // 固定说明句，原文不动
    var CLOSER = '这是创意起点，不是设计规格。';

    // 一段话的汉字与字母计数区间，标点不计
    var MIN_CHARS = 100;
    var MAX_CHARS = 150;
    // 拼句时的原始长度上限，标点算在里面，给汉字上限留余量
    var MAX_RAW = 150;

    // 计数与清理共用的标点表
    var PUNCT = /[\s。，、；：！？…—·「」《》（）()"'“”‘’!?.,:;]/g;

    // ---------------------------------------------------------------------
    // 通用工具
    // ---------------------------------------------------------------------
    function listOf(sel, key) {
        var value = sel && sel[key];
        if (!value) return [];
        return (Array.isArray(value) ? value : [value]).filter(Boolean);
    }

    function first(sel, key) {
        return listOf(sel, key)[0] || null;
    }

    // 卡面句切成短句：玩家改称你，句号与分号折成逗号，剔除书名号与引号
    function clauses(item) {
        if (!item) return [];
        return String(item.plain || '')
            .replace(/[《》「」]/g, '')
            .replace(/玩家/g, '你')
            .replace(/[。；;]/g, '，')
            .split('，')
            .map(function (part) { return part.trim(); })
            .filter(Boolean);
    }

    // 汉字与字母计数，标点与空白不计
    function charCount(text) {
        return String(text || '').replace(PUNCT, '').length;
    }

    // 收尾清理：剔除书名号、引号、阿拉伯数字与百分号，合并重复标点，去掉句首标点
    function tidy(text) {
        return String(text || '')
            .replace(/[《》「」]/g, '')
            .replace(/[0-9０-９%％]/g, '')
            .replace(/[；;]/g, '，')
            .replace(/，{2,}/g, '，')
            .replace(/。{2,}/g, '。')
            .replace(/，。/g, '。')
            .replace(/^[，。]+/, '');
    }

    // ---------------------------------------------------------------------
    // 压写：六条卡面句合计一百四十五到二百四十五字，入段要压到一百到一百五十字。
    // 每卡先取首句，再按卡序补后续分句，总长超过上限就停；首句合计超限时，
    // 从分句最多的卡逐句往回收。压写只做删句，不改句内判断，不新增内容。
    // ---------------------------------------------------------------------
    function compose(sel) {
        var slots = ORDER.map(function (key) {
            var item = first(sel, key);
            return { key: key, pool: clauses(item), parts: [] };
        }).filter(function (slot) {
            if (!slot.pool.length) return false;
            slot.parts = [slot.pool[0]];
            return true;
        });
        if (!slots.length) return '';

        function text() {
            var out = '';
            slots.forEach(function (slot) {
                out += slot.parts.join('，') + '。';
            });
            return out;
        }

        // 补句：一次给一张卡加一句，放进去超限就退回
        var guard = 0;
        var grew = true;
        while (grew && guard++ < 400) {
            grew = false;
            slots.forEach(function (slot) {
                var next = slot.pool[slot.parts.length];
                if (!next) return;
                var kept = slot.parts;
                slot.parts = kept.concat([next]);
                if (text().length > MAX_RAW) slot.parts = kept;
                else grew = true;
            });
        }

        // 收句：首句合计已经超限时，从分句最多的卡删起，每卡至少留首句
        guard = 0;
        while (text().length > MAX_RAW && guard++ < 400) {
            var target = null;
            slots.forEach(function (slot) {
                if (slot.parts.length > 1 && (!target || slot.parts.length > target.parts.length)) target = slot;
            });
            if (!target) break;
            target.parts = target.parts.slice(0, -1);
        }

        return tidy(text());
    }

    // 问题行：目标卡的 desc 就是下一步扩写要回答的问题，缺目标卡时用固定问句
    // 问题行：契约要求原文不动，见 docs/schema.md『提示词模板』。
    // 早期实现取目标卡 desc 入句，读出来是陈述句而非问题，已改回固定问句。
    function askLine(sel) {
        return ASK_PREFIX + ASK_FALLBACK + '。';
    }

    // ---------------------------------------------------------------------
    // 编译：一段话，空一行，问题行，空一行，固定说明句
    // ---------------------------------------------------------------------
    function compile(sel, options) {
        sel = sel || {};
        options = options || {};
        var axes = Array.isArray(options.axes) ? options.axes : (Array.isArray(GIG.axes) ? GIG.axes : []);
        if (!axes.length) return NO_DATA + '\n';
        var paragraph = compose(sel);
        if (!paragraph) return NO_DATA + '\n';
        return paragraph + '\n\n' + askLine(sel) + '\n\n' + CLOSER + '\n';
    }

    GIG.prompt = {
        compile: compile,
        ORDER: ORDER,
        NO_DATA: NO_DATA,
        ASK_PREFIX: ASK_PREFIX,
        ASK_FALLBACK: ASK_FALLBACK,
        CLOSER: CLOSER,
        charCount: charCount,
        MIN_CHARS: MIN_CHARS,
        MAX_CHARS: MAX_CHARS
    };
})();
