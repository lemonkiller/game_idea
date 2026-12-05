// 界面渲染与事件绑定：四层折叠的轴面板、每轴锁定与单独重抽、六章文档输出。
// 契约见 docs/schema.md。挂 window.GIG.render。
window.GIG = window.GIG || {};

(function () {
    var GIG = window.GIG;

    var BADGE_STYLES = {
        blue: 'border-od-blue/35 bg-od-blue/10 text-od-blue',
        purple: 'border-od-purple/35 bg-od-purple/10 text-od-purple',
        green: 'border-od-green/35 bg-od-green/10 text-od-green',
        yellow: 'border-od-yellow/35 bg-od-yellow/10 text-od-yellow',
        red: 'border-od-red/35 bg-od-red/10 text-od-red',
        cyan: 'border-od-cyan/35 bg-od-cyan/10 text-od-cyan'
    };

    var LAYER_STYLES = {
        play: { chip: 'text-od-purple border-od-purple/40', bar: 'bg-od-purple' },
        world: { chip: 'text-od-blue border-od-blue/40', bar: 'bg-od-blue' },
        look: { chip: 'text-od-green border-od-green/40', bar: 'bg-od-green' },
        limit: { chip: 'text-od-yellow border-od-yellow/40', bar: 'bg-od-yellow' }
    };

    var state = {
        enabled: null,
        locked: null,
        sel: null,
        trace: null,
        doc: '',
        missing: []
    };

    var el = {};

    // ---------------------------------------------------------------------
    // 工具
    // ---------------------------------------------------------------------
    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function formatInline(text) {
        var html = escapeHtml(text);
        html = html.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-od-bright">$1</strong>');
        return html;
    }

    function enabledAxes() {
        return (GIG.axes || []).filter(function (axis) {
            return state.enabled.has(axis.key) && (GIG.data[axis.key] || []).length > 0;
        });
    }

    // ---------------------------------------------------------------------
    // 文档输出排版
    // ---------------------------------------------------------------------
    function renderReadView(md) {
        var lines = md.split('\n');
        var html = '';
        for (var i = 0; i < lines.length; i++) {
            var line = lines[i];
            if (line.trim() === '---') {
                html += '<hr class="my-5 border-od-border/70">';
            } else if (line.indexOf('# ') === 0) {
                html += '<h2 class="text-lg sm:text-xl font-bold text-od-blue pt-1 pb-2 border-b border-od-border/60 flex items-center gap-2.5"><span class="w-1.5 h-4 rounded-full bg-od-blue shrink-0"></span><span>'
                    + escapeHtml(line.slice(2).trim()) + '</span></h2>';
            } else if (line.indexOf('### ') === 0) {
                html += '<h4 class="text-[15px] font-bold text-od-purple pt-1">' + escapeHtml(line.slice(4).trim()) + '</h4>';
            } else if (/^\s*- \[ \] /.test(line)) {
                html += '<div class="flex items-start gap-2.5 py-1 pl-1 text-od-text"><span class="mt-1.5 w-3.5 h-3.5 rounded border border-od-cyan/70 shrink-0"></span><span>'
                    + formatInline(line.replace(/^\s*- \[ \] /, '')) + '</span></div>';
            } else if (/^\s*\d+\.\s/.test(line)) {
                var m = line.match(/^\s*(\d+)\.\s(.*)$/);
                html += '<div class="flex items-start gap-2.5 py-1 pl-4 text-od-text"><span class="mt-1 px-1.5 py-0.5 rounded bg-od-panel text-xs font-mono font-bold text-od-yellow border border-od-border shrink-0 leading-none">'
                    + m[1] + '</span><span>' + formatInline(m[2]) + '</span></div>';
            } else if (/^\s+-\s/.test(line)) {
                html += '<div class="flex items-start gap-2 py-0.5 pl-6 text-od-text text-[15px]"><span class="text-od-muted mt-0.5">◦</span><span>'
                    + formatInline(line.trim().slice(2)) + '</span></div>';
            } else if (line.indexOf('- ') === 0) {
                html += '<div class="flex items-start gap-2.5 py-1 pl-1 text-od-text text-[16px]"><span class="text-od-cyan mt-0.5">•</span><span>'
                    + formatInline(line.slice(2)) + '</span></div>';
            } else if (line.trim() !== '') {
                html += '<p class="text-od-text">' + formatInline(line) + '</p>';
            }
        }
        return html;
    }

    function renderDocument(animate) {
        if (!el.readContainer) return;
        el.readContainer.innerHTML = renderReadView(state.doc);
        el.charCount.textContent = state.doc.length.toLocaleString() + ' 字';
        if (animate) {
            el.readContainer.classList.remove('animate-fresh');
            void el.readContainer.offsetWidth;
            el.readContainer.classList.add('animate-fresh');
            el.readContainer.scrollTop = 0;
        }
    }

    // ---------------------------------------------------------------------
    // 轴面板
    // ---------------------------------------------------------------------
    var LOCK_ICON_LOCKED = '<svg class="w-3.5 h-3.5 text-od-yellow" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clip-rule="evenodd"/></svg>';
    var LOCK_ICON_OPEN = '<svg class="w-3.5 h-3.5 text-od-muted group-hover:text-od-bright" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 119 0v3.75M3.75 21.75h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"/></svg>';
    var REROLL_ICON = '<svg class="w-3.5 h-3.5 text-od-muted group-hover:text-od-cyan" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992V4.356M2.985 19.644v-4.992m0 0h4.992M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182M2.985 14.652a8.25 8.25 0 0013.803 3.701l3.181-3.181"/></svg>';

    function groupLabel(axis, id) {
        if (!id) return '';
        for (var i = 0; i < (axis.groups || []).length; i++) {
            if (axis.groups[i].id === id) return axis.groups[i].label;
        }
        return '';
    }

    function itemChips(axis, picks) {
        var style = BADGE_STYLES[axis.color] || BADGE_STYLES.blue;
        if (!picks || picks.length === 0) {
            return '<span class="text-[13px] text-od-muted">本轴没有可用词条</span>';
        }
        return picks.map(function (item, index) {
            var meta = [];
            if (axis.key === 'genre' && picks.length > 1) meta.push(index === 0 ? '主' : '副');
            if (axis.key === 'mechanic') meta.push(item.weight === 'core' ? '核心' : '支撑');
            var gl = groupLabel(axis, item.group);
            if (gl) meta.push(gl);
            var title = (item.plain || '') + (item.desc ? '\n' + item.desc : '');
            return '<span class="inline-flex items-baseline gap-1 px-2 py-0.5 rounded-md border ' + style + ' text-[13px] font-semibold text-od-bright max-w-full whitespace-normal break-words" title="' + escapeHtml(title) + '">'
                + '<span>' + escapeHtml(item.name) + '</span>'
                + (meta.length ? '<span class="text-[10px] font-mono text-od-muted">' + escapeHtml(meta.join(' ')) + '</span>' : '')
                + '</span>';
        }).join('');
    }

    function axisCard(axis) {
        var on = state.enabled.has(axis.key);
        var locked = state.locked.has(axis.key);
        var picks = state.sel ? state.sel[axis.key] : null;
        var aff = state.trace && state.trace.affinity ? state.trace.affinity[axis.key] : null;
        var missing = !(GIG.data[axis.key] || []).length;
        var borderClass = locked
            ? 'bg-od-yellow/5 border-od-yellow/70'
            : (on ? 'bg-od-bg/75 border-od-border/80' : 'bg-od-panel/50 border-od-border/40');
        var interlock = '';
        if (axis.key === 'genre' && state.trace && state.trace.interlock) {
            interlock = '<span class="px-1.5 py-0.5 rounded bg-od-cyan/10 border border-od-cyan/40 text-[11px] font-mono text-od-cyan">咬合：' + escapeHtml(state.trace.interlock.mode) + '</span>';
        }
        return ''
            + '<div class="px-3 py-2.5 rounded-lg border flex flex-col gap-1.5 min-w-0 transition-colors ' + borderClass + '">'
            + '  <div class="flex items-center justify-between gap-2">'
            + '    <button type="button" data-toggle="' + axis.key + '" title="' + (on ? '点击关闭这条轴' : '点击开启这条轴') + '" class="flex items-center gap-1.5 min-w-0 text-left cursor-pointer">'
            + '      <span class="w-1.5 h-3.5 rounded-full ' + (on ? (LAYER_STYLES[axis.layer] || LAYER_STYLES.play).bar : 'bg-od-border') + ' shrink-0"></span>'
            + '      <span class="text-[13px] font-mono truncate ' + (locked ? 'text-od-yellow font-semibold' : (on ? 'text-od-bright' : 'text-od-muted line-through')) + '">' + escapeHtml(axis.label) + '</span>'
            + (axis.maxPicks > 1 ? '<span class="text-[11px] font-mono text-od-cyan/80 shrink-0">×' + axis.maxPicks + '</span>' : '')
            + '    </button>'
            + '    <div class="flex items-center gap-0.5 shrink-0">'
            + (aff !== null && aff !== undefined ? '<span class="text-[11px] font-mono text-od-muted mr-1">亲和 ' + aff + '</span>' : '')
            + '      <button type="button" data-reroll="' + axis.key + '" title="只重抽这条轴" class="group p-1 rounded hover:bg-od-card transition-colors cursor-pointer">' + REROLL_ICON + '</button>'
            + '      <button type="button" data-lock="' + axis.key + '" title="' + (locked ? '点击解锁' : '点击锁定，生成时保留') + '" class="group p-1 rounded hover:bg-od-card transition-colors cursor-pointer">' + (locked ? LOCK_ICON_LOCKED : LOCK_ICON_OPEN) + '</button>'
            + '    </div>'
            + '  </div>'
            + '  <div class="flex flex-wrap items-center gap-1.5 ' + (on ? '' : 'opacity-50') + '">' + itemChips(axis, picks) + interlock + '</div>'
            + (missing
                ? '<div class="text-[11px] font-mono text-od-red">缺少 data/' + axis.key + '.js，本轴不参与生成</div>'
                : '<div class="text-[11px] text-od-muted truncate" title="' + escapeHtml(axis.hint) + '">' + escapeHtml(axis.hint) + '</div>')
            + '</div>';
    }

    function renderAxesPanel() {
        if (!el.axesPanel) return;
        var layers = GIG.layers || [];
        var html = layers.map(function (layer) {
            var axes = (GIG.axes || []).filter(function (axis) { return axis.layer === layer.id; });
            var style = LAYER_STYLES[layer.id] || LAYER_STYLES.play;
            var onCount = axes.filter(function (axis) { return state.enabled.has(axis.key); }).length;
            return ''
                + '<details open class="rounded-lg border border-od-border/70 bg-od-panel/40 overflow-hidden">'
                + '  <summary class="px-3 py-2 cursor-pointer select-none flex items-center justify-between gap-2 hover:bg-od-card/60">'
                + '    <span class="flex items-center gap-2 min-w-0">'
                + '      <span class="w-1.5 h-3.5 rounded-full ' + style.bar + ' shrink-0"></span>'
                + '      <span class="text-[13px] font-bold text-od-bright">' + escapeHtml(layer.label) + '</span>'
                + '      <span class="text-[11px] font-mono ' + style.chip.split(' ')[0] + ' border px-1.5 py-0.5 rounded ' + style.chip.split(' ')[1] + '">'
                + onCount + '/' + axes.length + '</span>'
                + '    </span>'
                + '    <span class="text-[11px] text-od-muted truncate">' + escapeHtml(layer.hint) + '</span>'
                + '  </summary>'
                + '  <div class="p-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">'
                + axes.map(axisCard).join('')
                + '  </div>'
                + '</details>';
        }).join('');
        el.axesPanel.innerHTML = html;
    }

    function updateHeader() {
        var onCount = enabledAxes().length;
        if (el.axesCount) el.axesCount.textContent = onCount + ' 轴参与生成';
        if (el.lockCount) {
            var n = state.locked.size;
            el.lockCount.textContent = '已锁定 ' + n + ' 项';
            el.lockCount.classList.toggle('hidden', n === 0);
        }
        if (el.unlockAll) el.unlockAll.classList.toggle('hidden', state.locked.size === 0);
        var traceText = '';
        if (state.trace) {
            var t = state.trace;
            traceText = '平均亲和 ' + t.avgAffinity + ' · 修复 ' + t.fixes.length + ' 次 · 重试 ' + t.retries + ' 次';
            if (t.interlock) traceText += ' · 咬合 ' + t.interlock.mode;
            if (!t.ok) traceText += ' · 残留冲突 ' + t.residual.length;
        }
        if (el.traceLabel) el.traceLabel.textContent = traceText;
        if (el.conflictBanner) {
            if (state.trace && !state.trace.ok && state.trace.residual.length) {
                var first = state.trace.residual[0];
                var lockedAxes = [];
                (first.axes || []).forEach(function (key) {
                    if (state.locked.has(key)) {
                        var axis = (GIG.axes || []).filter(function (a) { return a.key === key; })[0];
                        if (axis) lockedAxes.push(axis.label);
                    }
                });
                el.conflictText.textContent = first.detail
                    + (lockedAxes.length ? '（涉及已锁定轴：' + lockedAxes.join('、') + '，请解锁其中一项后重新生成）' : '');
                el.conflictBanner.classList.remove('hidden');
            } else {
                el.conflictBanner.classList.add('hidden');
            }
        }
        if (el.missingBanner) {
            if (state.missing.length) {
                el.missingText.textContent = '缺少词库文件：' + state.missing.map(function (axis) {
                    return 'data/' + axis.key + '.js（' + axis.label + '）';
                }).join('、') + '。这些轴暂不参与生成。';
                el.missingBanner.classList.remove('hidden');
            } else {
                el.missingBanner.classList.add('hidden');
            }
        }
    }

    function renderAll(animate) {
        renderAxesPanel();
        updateHeader();
        renderDocument(animate);
    }

    // ---------------------------------------------------------------------
    // 生成
    // ---------------------------------------------------------------------
    function engineOptions() {
        return {
            axes: GIG.axes,
            data: GIG.data,
            enabledKeys: state.enabled,
            lockedKeys: state.locked,
            exclusions: GIG.tagExclusions,
            prevSel: state.sel
        };
    }

    function applyResult(result) {
        if (!result) return;
        state.sel = result.sel;
        state.trace = result.trace;
        state.doc = GIG.prompt.compile(result.sel, { interlock: result.trace.interlock });
        renderAll(true);
    }

    function generate() {
        var axes = enabledAxes();
        if (axes.length === 0) {
            state.doc = '没有可用的轴数据：请在 data/ 目录补齐各轴词条文件。';
            state.trace = null;
            renderAll(false);
            return;
        }
        // 关掉的轴不进入选区
        var result = GIG.engine.generate(engineOptions());
        applyResult(result);
    }

    function rerollAxis(key) {
        if (state.locked.has(key)) return;
        var result = GIG.engine.rerollAxis({
            axes: GIG.axes,
            data: GIG.data,
            enabledKeys: state.enabled,
            lockedKeys: state.locked,
            exclusions: GIG.tagExclusions,
            prevSel: state.sel,
            key: key
        });
        if (!result) return;
        applyResult(result);
    }

    function toggleAxis(key) {
        if (state.enabled.has(key)) state.enabled.delete(key);
        else state.enabled.add(key);
        generate();
    }

    function toggleLock(key) {
        if (state.locked.has(key)) state.locked.delete(key);
        else state.locked.add(key);
        renderAxesPanel();
        updateHeader();
    }

    function unlockAll() {
        state.locked.clear();
        generate();
    }

    // ---------------------------------------------------------------------
    // 复制
    // ---------------------------------------------------------------------
    var copyTimer = null;

    function copyDoc() {
        if (!state.doc) return;
        var temp = document.createElement('textarea');
        temp.value = state.doc;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        temp.setSelectionRange(0, 999999);
        try {
            document.execCommand('copy');
        } catch (e) {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(state.doc);
            }
        }
        document.body.removeChild(temp);

        el.copyText.textContent = '已复制';
        el.copyBtn.classList.remove('bg-od-blue');
        el.copyBtn.classList.add('bg-od-green');
        if (copyTimer) clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
            el.copyText.textContent = '一键复制';
            el.copyBtn.classList.remove('bg-od-green');
            el.copyBtn.classList.add('bg-od-blue');
        }, 1500);
    }

    // ---------------------------------------------------------------------
    // 启动：动态加载各轴词条，缺文件给提示而不是白屏
    // ---------------------------------------------------------------------
    function loadAxisData(done) {
        var axes = GIG.axes || [];
        GIG.data = GIG.data || {};
        var missing = [];
        var index = 0;

        function next() {
            if (index >= axes.length) {
                done(missing);
                return;
            }
            var axis = axes[index++];
            if ((GIG.data[axis.key] || []).length > 0) {
                next();
                return;
            }
            var script = document.createElement('script');
            script.src = 'data/' + axis.key + '.js';
            script.async = false;
            script.onload = function () { next(); };
            script.onerror = function () { missing.push(axis); next(); };
            document.head.appendChild(script);
        }
        next();
    }

    function bindEvents() {
        el.generateBtn.addEventListener('click', generate);
        el.copyBtn.addEventListener('click', copyDoc);
        if (el.unlockAll) el.unlockAll.addEventListener('click', unlockAll);

        el.axesPanel.addEventListener('click', function (event) {
            var target = event.target.closest ? event.target.closest('[data-lock],[data-reroll],[data-toggle]') : null;
            if (!target) return;
            if (target.hasAttribute('data-lock')) toggleLock(target.getAttribute('data-lock'));
            else if (target.hasAttribute('data-reroll')) rerollAxis(target.getAttribute('data-reroll'));
            else if (target.hasAttribute('data-toggle')) toggleAxis(target.getAttribute('data-toggle'));
        });

        window.addEventListener('keydown', function (event) {
            if (event.code === 'Space' && !event.repeat) {
                var tag = document.activeElement ? document.activeElement.tagName : '';
                if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'BUTTON') {
                    event.preventDefault();
                    generate();
                }
            }
        });
    }

    function collectElements() {
        el = {
            generateBtn: document.getElementById('generateBtn'),
            unlockAll: document.getElementById('unlockAllBtn'),
            axesPanel: document.getElementById('axesPanel'),
            axesCount: document.getElementById('axesCount'),
            lockCount: document.getElementById('lockCount'),
            traceLabel: document.getElementById('traceLabel'),
            missingBanner: document.getElementById('missingBanner'),
            missingText: document.getElementById('missingText'),
            conflictBanner: document.getElementById('conflictBanner'),
            conflictText: document.getElementById('conflictText'),
            readContainer: document.getElementById('readContainer'),
            charCount: document.getElementById('charCountLabel'),
            copyBtn: document.getElementById('copyBtn'),
            copyText: document.getElementById('copyBtnText')
        };
    }

    function initState() {
        state.enabled = new Set();
        state.locked = new Set();
        (GIG.axes || []).forEach(function (axis) {
            if (axis.defaultOn !== false) state.enabled.add(axis.key);
        });
    }

    function showFatal(message) {
        if (el.axesPanel) {
            el.axesPanel.innerHTML = '<div class="p-4 rounded-lg border border-od-red/50 bg-od-red/10 text-sm text-od-red">'
                + escapeHtml(message) + '</div>';
        }
        if (el.readContainer) {
            el.readContainer.innerHTML = '<p class="text-od-red text-sm">' + escapeHtml(message) + '</p>';
        }
    }

    function boot() {
        collectElements();
        if (!GIG.axes || !GIG.engine || !GIG.prompt) {
            showFatal('脚本没有按顺序加载：请确认 data/axes.js、app/engine.js、app/prompt.js 都在 app/render.js 之前。');
            return;
        }
        initState();
        bindEvents();
        loadAxisData(function (missing) {
            state.missing = missing;
            renderAxesPanel();
            updateHeader();
            generate();
        });
    }

    GIG.render = {
        boot: boot,
        renderReadView: renderReadView,
        loadAxisData: loadAxisData,
        state: state
    };
})();
