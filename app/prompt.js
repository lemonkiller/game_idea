// 提示词编译：六章固定标题，从选中词条拼出给大模型的设计书。
// 契约见 docs/schema.md。挂 window.GIG.prompt。
window.GIG = window.GIG || {};

(function () {
    var GIG = window.GIG;

    var CHAPTER_TITLES = [
        '# 一、概念与定位',
        '# 二、核心玩法与循环',
        '# 三、世界观与角色',
        '# 四、视听风格',
        '# 五、创作限制与设计约束',
        '# 六、体量、受众与验收'
    ];

    function listOf(sel, key) {
        var value = sel[key];
        if (!value) return [];
        return (Array.isArray(value) ? value : [value]).filter(Boolean);
    }

    function first(sel, key) {
        return listOf(sel, key)[0] || null;
    }

    // 句末补句号，避免词条 desc 自带句号时出现两个
    function sentence(text) {
        var value = String(text || '').trim();
        if (!value) return '';
        if (/[。！？；：]$/.test(value)) return value;
        return value + '。';
    }

    // 每章都要出现：该章所有轴都没启用时用兜底说明，避免整章消失
    function section(title, lines, fallback) {
        var body = lines.filter(function (line) { return line !== null && line !== undefined; }).join('\n').trim();
        if (!body) body = fallback || '本章涉及的轴本次未参与生成，按可交付的最小范围处理。';
        return title + '\n\n' + body + '\n';
    }

    // 限制词条转两条落地建议，按标记取模板
    var LIMIT_TIPS = {
        micro: '把可玩内容压进一个核心循环，删掉只在第二次游玩才会看到的分支与场景',
        small: '把美术与音频资产控制在一个人能持续交付的量，复用优先于新增',
        medium: '先锁定一条可交付的主线体验，把团队人力并行到同一条体验的不同环节',
        large: '提前定下模块边界与接口，让不同工种可以并行而不互相等待',
        flat2d: '所有场景用同一套二维图元拼装，用调色与光影区分区域，不新增绘制工序',
        side2d: '把镜头运动与关卡高度差当作唯一的空间语言，不做前后纵深',
        topdown: '让信息密度集中在地面平面，所有可交互物件用轮廓与颜色区分',
        iso: '固定一套斜四十五度的投影规则，所有建筑与道具按同一网格对齐',
        first3d: '把玩家可见范围压到一条走廊的宽度，用遮挡替代远景建模',
        third3d: '所有镜头路径预先规划，用固定机位与短距离推拉替代自由摄像机',
        abstract: '把全部反馈收进排版与数值变化，不依赖任何实体场景资产',
        solo: '移除联机、账号与排行榜，进度只存在本地，全部内容按单人节奏排布',
        local: '同屏时两条操作互不遮挡视线，界面信息按左右分区排布',
        online: '先做一条能跑通的最小联机链路，再往上叠玩法，避免玩法等待网络',
        competitive: '把平衡性建立在可验证的数值表上，改动先经过表格再进代码',
        async: '把玩家之间的交互设计成留言与状态，避免任何需要同时在线的前提',
        idle: '把离线收益写进核心循环，玩家回来时第一眼看到变化',
        twitch: '把输入延迟压到一帧以内，所有动画前摇保持可预测的固定时长',
        fast: '把单次操作的有效窗口控制在半秒左右，失败后允许立刻重试',
        tactical: '让关键信息在决策前全部可见，用信息量制造难度而不是用反应速度',
        epic: '用规模感承载情绪，把镜头、音乐与地形尺度统一放大',
        grim: '把希望压到最低，但不给玩家无法应对的绝境',
        horror: '恐惧来自信息缺失与失控感，不做靠突然音量吓人的廉价桥段',
        comedy: '笑点建立在系统规则的可预期反应上，不做纯文本玩梗',
        tragic: '让损失不可逆，但每一次损失都由玩家自己的选择造成',
        cozy: '所有失败都可挽回，节奏允许玩家随时停下'
    };

    // 时间结构落地指令：按时间标记取一条，写进第二章主类型之后
    var TIME_TIPS = {
        realtime: '时间连续推进，判定按真实帧结算，双方随时可以行动，不做回合停顿，也不给出手排队',
        turnbased: '一次只有一方行动，行动完交棒，回合内不许出现只有实时操作才能完成的判定',
        atb: '时间连续推进，行动由行动条或冷却离散触发，条满或冷却结束才能出手，插队与打断写进同一条时间轴',
        simultaneous: '双方在同一时刻提交动作再一起结算，不许让先手方看到后手方的选择',
        rtwp: '时间连续推进，玩家可以随时暂停下令，暂停时全场冻结，恢复后按同一时间轴继续推进'
    };

    function timeTagOf(item) {
        if (!item || !Array.isArray(item.tags)) return null;
        var tags = GIG.tagSet || {};
        for (var i = 0; i < item.tags.length; i++) {
            if (tags[item.tags[i]] === 'time') return item.tags[i];
        }
        return null;
    }

    function limitSuggestions(item) {
        var tips = [];
        (item.tags || []).forEach(function (tag) {
            if (LIMIT_TIPS[tag] && tips.indexOf(LIMIT_TIPS[tag]) === -1) tips.push(LIMIT_TIPS[tag]);
        });
        var fallback = [
            '以「' + item.name + '」为前提重排资源优先级，先砍掉不服务于它的第二个系统',
            '为「' + item.name + '」写一份可执行的自检清单，交付前逐项对照，越界就删功能'
        ];
        fallback.forEach(function (line) {
            if (tips.length < 2 && tips.indexOf(line) === -1) tips.push(line);
        });
        return tips.slice(0, 2);
    }

    function acceptanceCriteria(sel) {
        var scope = first(sel, 'scope');
        var limit = first(sel, 'limit');
        var platform = first(sel, 'platform');
        var lines = [];
        lines.push('- [ ] 核心循环能在一次试玩内跑通：玩家不看说明也能完成第一轮目标，'
            + (scope ? '单局时长控制在「' + scope.name + '」的范围内' : '单局时长与体量设定一致'));
        lines.push('- [ ] 冲突自检通过：全部词条的标记互斥、排斥与依赖在实现前逐条核对，'
            + (limit ? '「' + limit.name + '」这条限制在成品里可以被指出具体落在哪一处' : '所有限制都在成品里有对应体现'));
        lines.push('- [ ] 交付形态可运行：' + (platform ? '在「' + platform.name + '」上完成一次从启动到结算的完整流程' : '在目标平台上完成一次从启动到结算的完整流程')
            + '，无阻塞性缺陷，退出重进后进度状态一致');
        return lines;
    }

    function compile(sel, options) {
        sel = sel || {};
        options = options || {};
        var interlock = options.interlock || null;

        var genres = listOf(sel, 'genre');
        var primary = genres[0] || null;
        var secondary = genres[1] || null;
        var mechanics = listOf(sel, 'mechanic');
        var loop = first(sel, 'loop');
        var goal = first(sel, 'goal');
        var level = first(sel, 'level');
        var control = first(sel, 'control');
        var players = first(sel, 'players');
        var era = first(sel, 'era');
        var subject = first(sel, 'subject');
        var hook = first(sel, 'hook');
        var cast = first(sel, 'cast');
        var view = first(sel, 'view');
        var art = first(sel, 'art');
        var audio = first(sel, 'audio');
        var tone = first(sel, 'tone');
        var limit = first(sel, 'limit');
        var platform = first(sel, 'platform');
        var input = first(sel, 'input');
        var scope = first(sel, 'scope');
        var business = first(sel, 'business');
        var fun = first(sel, 'fun');
        var audience = first(sel, 'audience');

        var chapters = [];

        // -----------------------------------------------------------------
        // 第一章
        // -----------------------------------------------------------------
        var ch1 = [];
        if (primary) {
            var concept = '这是一款以「' + primary.name + '」为核心玩法的游戏';
            if (secondary) concept += '，混搭「' + secondary.name + '」作为副类型';
            if (era) concept += '，故事发生在「' + era.name + '」';
            if (subject) concept += '，题材聚焦「' + subject.name + '」';
            concept += '。';
            ch1.push(concept);
        }
        if (primary && primary.plain) ch1.push('- **这是什么**：' + primary.plain + '。');
        if (secondary && secondary.plain) ch1.push('- **副类型提供什么**：' + secondary.plain + '。');
        if (hook) ch1.push('- **故事钩子**：' + hook.name + '。' + sentence(hook.desc));
        if (era) ch1.push('- **时代与场景**：' + era.name + '。' + sentence(era.desc));
        if (subject) ch1.push('- **题材**：' + subject.name + '。' + sentence(subject.desc));
        if (platform) ch1.push('- **目标平台**：' + platform.name + '。' + sentence(platform.desc));
        if (scope) ch1.push('- **体量定位**：' + scope.name + '。' + sentence(scope.desc));
        if (primary && primary.ref) ch1.push('- **市场参照**：' + primary.ref + '。');
        chapters.push(section(CHAPTER_TITLES[0], ch1, '本次没有启用玩法类型轴，请先补齐 data/genre.js 再生成。'));

        // -----------------------------------------------------------------
        // 第二章
        // -----------------------------------------------------------------
        var ch2 = [];
        if (primary) {
            ch2.push('### 主类型：' + primary.name);
            ch2.push(sentence(primary.desc) + (primary.ref ? '（参照：' + primary.ref + '）' : ''));
        }
        var timeTag = timeTagOf(primary) || timeTagOf(secondary);
        if (timeTag && TIME_TIPS[timeTag]) {
            ch2.push('');
            ch2.push('### 时间结构：' + ((GIG.tagLabels && GIG.tagLabels[timeTag]) || timeTag));
            ch2.push(TIME_TIPS[timeTag]);
        }
        if (secondary && interlock) {
            ch2.push('');
            ch2.push('### 混搭咬合：' + interlock.mode);
            ch2.push('副类型「' + secondary.name + '」：' + sentence(secondary.desc));
            ch2.push('咬合方式按' + interlock.rule + '定为' + interlock.mode + '。' + interlock.detail);
        } else if (secondary) {
            ch2.push('');
            ch2.push('### 副类型：' + secondary.name);
            ch2.push(sentence(secondary.desc));
        }
        if (mechanics.length) {
            ch2.push('');
            ch2.push('### 机制清单');
            mechanics.forEach(function (item) {
                var kind = item.weight === 'core' ? '核心机制' : (item.weight === 'support' ? '支撑机制' : '机制');
                ch2.push('- **' + item.name + '（' + kind + '）**：' + sentence(item.desc));
            });
        }
        if (control) {
            ch2.push('');
            ch2.push('### 操控粒度：' + control.name);
            ch2.push(sentence(control.desc));
        }
        if (loop) {
            ch2.push('');
            ch2.push('### 三层时间循环：' + loop.name);
            if (loop.desc) ch2.push(sentence(loop.desc));
            if (loop.secLoop) ch2.push('1. **秒级循环**：' + sentence(loop.secLoop));
            if (loop.minLoop) ch2.push('2. **分钟级循环**：' + sentence(loop.minLoop));
            if (loop.hourLoop) ch2.push('3. **小时级循环**：' + sentence(loop.hourLoop));
            ch2.push('三层循环必须同时存在：秒级决定手感，分钟级决定一局的目标，小时级决定长期追求。');
        }
        if (level) {
            ch2.push('');
            ch2.push('### 空间与关卡结构：' + level.name);
            ch2.push(sentence(level.desc));
        }
        if (goal) {
            ch2.push('');
            ch2.push('### 目标与成长：' + goal.name);
            ch2.push(sentence(goal.desc));
        }
        if (players) {
            ch2.push('');
            ch2.push('### 玩家构成：' + players.name);
            ch2.push(sentence(players.desc));
        }
        if (fun) {
            ch2.push('');
            ch2.push('### 乐趣来源：' + fun.name);
            ch2.push(sentence(fun.desc));
        }
        chapters.push(section(CHAPTER_TITLES[1], ch2, '本次没有启用核心玩法轴，按最小可交付循环处理：一个目标、一次失败、一次重开。'));

        // -----------------------------------------------------------------
        // 第三章
        // -----------------------------------------------------------------
        var ch3 = [];
        if (era) ch3.push('- **时代与场景（' + era.name + '）**：' + sentence(era.desc));
        if (subject) ch3.push('- **题材（' + subject.name + '）**：' + sentence(subject.desc));
        if (hook) ch3.push('- **故事钩子（' + hook.name + '）**：' + sentence(hook.desc) + '它要在开场三分钟内被玩家感知到。');
        if (cast) ch3.push('- **角色阵容（' + cast.name + '）**：' + sentence(cast.desc));
        if (tone) ch3.push('- **叙事基调（' + tone.name + '）**：' + sentence(tone.desc) + '界面文案、事件反馈与节奏控制都按这个基调统一。');
        chapters.push(section(CHAPTER_TITLES[2], ch3, '本次没有启用世界层轴，世界观按已选玩法与美术基调收敛，不新增设定。'));

        // -----------------------------------------------------------------
        // 第四章
        // -----------------------------------------------------------------
        var ch4 = [];
        if (view) ch4.push('- **视角与空间（' + view.name + '）**：' + sentence(view.desc));
        if (art) ch4.push('- **美术风格（' + art.name + '）**：' + sentence(art.desc));
        if (audio) ch4.push('- **音频与配乐（' + audio.name + '）**：' + sentence(audio.desc));
        if (view || art || audio) {
            ch4.push('- **可读性底线**：玩家主体、可交互物件、危险来源与环境背景之间必须有清晰的轮廓与颜色区分，'
                + (view ? '在「' + view.name + '」的构图下先验证这一点' : '在任何镜头距离下都先验证这一点') + '。');
        }
        chapters.push(section(CHAPTER_TITLES[3], ch4, '本次没有启用表现层轴，按核心玩法所需的可读性选择视角、美术工序与音效。'));

        // -----------------------------------------------------------------
        // 第五章
        // -----------------------------------------------------------------
        var ch5 = [];
        if (limit) {
            ch5.push('### 必须绕开的限制：' + limit.name);
            ch5.push('这条限制是设计前提，不是待办事项：' + sentence(limit.desc));
            ch5.push('绕开的含义是：任何与它冲突的功能直接删除，不为它增加特例。');
            ch5.push('');
            ch5.push('落地建议：');
            limitSuggestions(limit).forEach(function (line) {
                ch5.push('- ' + line + '。');
            });
        }
        if (platform) {
            ch5.push('');
            ch5.push('### 平台硬约束：' + platform.name);
            ch5.push(sentence(platform.desc));
        }
        if (input) {
            ch5.push('');
            ch5.push('### 输入约束：' + input.name);
            ch5.push(sentence(input.desc));
        }
        if (business) {
            ch5.push('');
            ch5.push('### 商业约束：' + business.name);
            ch5.push(sentence(business.desc));
        }
        chapters.push(section(CHAPTER_TITLES[4], ch5, '### 必须绕开的限制\n\n本次没有启用创作限制轴：请自己定一条必须绕开的限制，例如“只做一个输入”。\n\n落地建议：\n- 把这条限制写进代码里的常量，任何超出它的功能直接删除。\n- 在第一次可玩版本上验证这条限制是否仍然成立。'));

        // -----------------------------------------------------------------
        // 第六章
        // -----------------------------------------------------------------
        var ch6 = [];
        if (scope) {
            ch6.push('### 体量：' + scope.name);
            ch6.push(sentence(scope.desc));
        }
        if (audience) {
            ch6.push('');
            ch6.push('### 目标受众：' + audience.name);
            ch6.push(sentence(audience.desc) + '难度曲线、文字量与内容尺度都按这个受众校准。');
        }
        ch6.push('');
        ch6.push('### 验收标准');
        acceptanceCriteria(sel).forEach(function (line) { ch6.push(line); });
        chapters.push(section(CHAPTER_TITLES[5], ch6));

        var preamble = '把下面的内容当作已经拍板的设计方案，直接进入可实现的原型范围。不要替换核心设定，不要补充与方案冲突的系统。\n';

        return preamble + '\n' + chapters.filter(Boolean).join('\n---\n\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
    }

    GIG.prompt = {
        CHAPTER_TITLES: CHAPTER_TITLES,
        limitSuggestions: limitSuggestions,
        acceptanceCriteria: acceptanceCriteria,
        compile: compile
    };
})();
