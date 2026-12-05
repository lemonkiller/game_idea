// 界面渲染与事件绑定：六块磁贴卡、每卡锁定与单卡重抽、一段话产物与页脚说明句。
// 契约见 docs/schema.md。挂 window.GIG.render。
window.GIG = window.GIG || {};

(function () {
    var GIG = window.GIG;

    // 卡名的层色：play 紫，world 蓝。只是文字颜色，不表示分组。
    var LAYER_STYLES = {
        play: 'text-od-purple',
        world: 'text-od-blue'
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
    // 产物排版：段落逐行成段，空行不占版面；问题行与固定说明句由引导块单独渲染
    function renderReadView(md) {
        var lines = String(md || '').split('\n');
        var html = '';
        for (var i = 0; i < lines.length; i++) {
            var line = lines[i];
            if (line.trim() === '') continue;
            // 问题行与固定说明句不进段落区，由引导块显示
            if (line.indexOf(GIG.prompt.ASK_PREFIX) === 0) continue;
            if (line === GIG.prompt.CLOSER) continue;
            html += '<p class="text-od-text">' + formatInline(line) + '</p>';
        }
        if (!html) return '<p class="text-od-muted">按上面的生成按钮抽六条</p>';
        return html;
    }

    // 产物三段式：段落区可滚，空白在中间，引导块贴底（问题行、分隔线、说明句）
    function renderDocument(animate) {
        if (!el.readContainer) return;
        var askLine = '';
        String(state.doc || '').split('\n').forEach(function (line) {
            if (line.indexOf(GIG.prompt.ASK_PREFIX) === 0) askLine = line;
        });
        if (el.readBody) el.readBody.innerHTML = renderReadView(state.doc);
        if (el.askLine) {
            el.askLine.innerHTML = askLine ? formatInline(askLine) : '';
            el.askLine.classList.toggle('hidden', !askLine);
        }
        if (el.closer) el.closer.textContent = GIG.prompt.CLOSER;
        // 字数只算一段话本体，问题行与固定说明句不计
        el.charCount.textContent = GIG.prompt.charCount(state.doc.split('\n\n')[0] || '').toLocaleString() + ' 字';
        if (animate) {
            el.readContainer.classList.remove('animate-fresh');
            void el.readContainer.offsetWidth;
            el.readContainer.classList.add('animate-fresh');
            if (el.readScroll) el.readScroll.scrollTop = 0;
        }
    }

    // ---------------------------------------------------------------------
    // 六卡面板
    // ---------------------------------------------------------------------
    var LOCK_ICON_LOCKED = '<svg class="w-3.5 h-3.5 text-od-yellow" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clip-rule="evenodd"/></svg>';
    var LOCK_ICON_OPEN = '<svg class="w-3.5 h-3.5 text-od-muted group-hover:text-od-bright" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 119 0v3.75M3.75 21.75h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"/></svg>';
    var REROLL_ICON = '<svg class="w-3.5 h-3.5 text-od-muted group-hover:text-od-cyan" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992V4.356M2.985 19.644v-4.992m0 0h4.992M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182M2.985 14.652a8.25 8.25 0 0013.803 3.701l3.181-3.181"/></svg>';
    // 卡的开关：睁眼表示这张卡参与生成，斜线眼表示已关闭
    var EYE_ICON_ON = '<svg class="w-3.5 h-3.5 text-od-muted group-hover:text-od-bright" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>';
    var EYE_ICON_OFF = '<svg class="w-3.5 h-3.5 text-od-muted group-hover:text-od-bright" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"/></svg>';

    // 一张卡一块磁贴：卡名与词条名竖排在左，开关、重抽、锁定三个图标按钮横排在右。
    // 同一卡抽到多个词条时各占一块磁贴，卡名在每块上重复标注。
    function elementCard(axis, item) {
        var on = state.enabled.has(axis.key);
        var locked = state.locked.has(axis.key);
        var missing = !(GIG.data[axis.key] || []).length;
        var layerClass = LAYER_STYLES[axis.layer] || LAYER_STYLES.play;
        var name = item ? item.name : (missing ? '缺词库文件' : '未启用');
        // 锁定用左侧竖条与词条名颜色表示，关闭仍用灰色加删除线
        var nameClass = item
            ? (locked ? 'text-od-yellow' : (on ? 'text-od-bright' : 'text-od-muted line-through'))
            : 'text-od-muted';
        // 悬停提示带上卡面句与扩写注意点，不占版面
        var title = '';
        if (item) {
            title = (item.plain || '') + (item.desc ? '\n' + item.desc : '');
        }
        var toggleIcon = on ? EYE_ICON_ON : EYE_ICON_OFF;
        var btnClass = 'group p-1 rounded hover:bg-od-card transition-colors cursor-pointer shrink-0';
        // 锁定磁贴换底色与边框；竖条绝对定位在磁贴左缘，不参与排布，锁定时文字不右移
        var tileClass = locked
            ? 'bg-od-yellow/5 border-od-yellow/70'
            : 'bg-od-card/40 border-od-border/70 hover:bg-od-card/80';
        // 修饰组两张磁贴在大屏各占两列，占满一排；窄屏网格两列，仍各占一列
        var lockBar = locked ? '<span class="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-od-yellow"></span>' : '';
        return ''
            + '<div class="group relative flex items-center gap-3 min-h-[80px] xl:min-h-[88px] px-3.5 py-3 rounded-lg border min-w-0 transition-colors ' + tileClass + '">'
            + lockBar
            + '  <div class="flex flex-col gap-0.5 flex-1 min-w-0">'
            + '    <span class="text-[13px] font-mono ' + layerClass + '">' + escapeHtml(axis.label) + '</span>'
            + '    <span class="truncate text-[16px] font-semibold ' + nameClass + '"' + (title ? ' title="' + escapeHtml(title) + '"' : '') + '>' + escapeHtml(name) + '</span>'
            + '  </div>'
            + '  <div class="flex items-center gap-1 shrink-0">'
            + '    <button type="button" data-toggle="' + axis.key + '" title="' + (on ? '关闭这张卡' : '开启这张卡') + '" class="' + btnClass + '">' + toggleIcon + '</button>'
            + '    <button type="button" data-reroll="' + axis.key + '" title="重抽这张卡" class="' + btnClass + '">' + REROLL_ICON + '</button>'
            + '    <button type="button" data-lock="' + axis.key + '" title="' + (locked ? '点击解锁' : '点击锁定，生成时保留') + '" class="' + btnClass + '">' + (locked ? LOCK_ICON_LOCKED : LOCK_ICON_OPEN) + '</button>'
            + '  </div>'
            + '</div>';
    }

    // 一张卡一张卡片；抽到多个词条时按词条拆成多张，卡名在每张上重复标注
    function axisCards(axis) {
        var picks = state.sel ? (state.sel[axis.key] || []) : [];
        if (!picks.length) return elementCard(axis, null);
        return picks.map(function (item) {
            return elementCard(axis, item);
        }).join('');
    }

    // 卡面板：六块磁贴平铺一格网，不分两组、不折叠；卡名按层色区分
    function renderAxesPanel() {
        if (!el.axesPanel) return;
        el.axesPanel.innerHTML = ''
            + '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">'
            + (GIG.axes || []).map(axisCards).join('')
            + '</div>';
    }

    function updateHeader() {
        var onCount = enabledAxes().length;
        if (el.axesCount) el.axesCount.textContent = (GIG.axes || []).length + ' 卡 · 启用 ' + onCount;
        if (el.lockCount) {
            var n = state.locked.size;
            el.lockCount.textContent = '已锁定 ' + n + ' 张';
            el.lockCount.classList.toggle('hidden', n === 0);
        }
        if (el.unlockAll) el.unlockAll.classList.toggle('hidden', state.locked.size === 0);
        var traceText = '';
        if (state.trace) {
            var t = state.trace;
            traceText = '修复 ' + t.fixes.length + ' 次 · 重试 ' + t.retries + ' 次';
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
                    + (lockedAxes.length ? '（涉及已锁定卡：' + lockedAxes.join('、') + '，请解锁其中一张后重新生成）' : '');
                el.conflictBanner.classList.remove('hidden');
            } else {
                el.conflictBanner.classList.add('hidden');
            }
        }
        if (el.missingBanner) {
            if (state.missing.length) {
                el.missingText.textContent = '缺少词库文件：' + state.missing.map(function (axis) {
                    return 'data/' + axis.key + '.js（' + axis.label + '）';
                }).join('、') + '。这些卡暂不参与生成。';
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
        state.doc = GIG.prompt.compile(result.sel);
        renderAll(true);
    }

    function generate() {
        var axes = enabledAxes();
        if (axes.length === 0) {
            state.doc = '没有可用的卡数据：请在 data/ 目录补齐各卡词条文件。';
            state.trace = null;
            renderAll(false);
            return;
        }
        // 关掉的卡不进入选区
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
    // 启动：动态加载各卡词条，缺文件给提示而不是白屏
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
            copyText: document.getElementById('copyBtnText'),
            closer: document.getElementById('closerText'),
            readBody: document.getElementById('readBody'),
            askLine: document.getElementById('askLine'),
            readScroll: document.getElementById('readScroll')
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
