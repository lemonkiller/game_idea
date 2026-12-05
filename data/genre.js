// 玩法类型（genre）：65 条，分十四组
// 字段与取值范围见 docs/schema.md。旧版 26 条全部迁入，其中「潜行暗杀」按单一玩法单元拆为「贴身处决」。
if (typeof window === 'undefined') { global.window = {}; }

window.GIG = window.GIG || {};
window.GIG.data = window.GIG.data || {};
window.GIG.data.genre = [
  // 动作与格斗 7
  {
    name: '类魂硬核动作',
    plain: '在险境里反复试错，靠精准闪避与反击一点点摸清强敌套路',
    desc: '冷静观察强敌招式前摇，严格控制体力条，在一招一式的精准博弈中寻找破绽',
    pace: ['快', '中'], tone: ['黑暗', '严肃'], combat: ['战斗'], space: ['立体3D', '平面2D'], scale: ['微观个体'],
    group: 'action',
    tags: ['grim', 'mature', 'twitch', 'third3d', 'realtime'],
    requires: [], bans: [],
    ref: '《只狼》《泰坦之魂》'
  },
  {
    name: '贴身处决',
    plain: '悄悄贴近守卫背后，在极短的窗口里完成一次干净利落的解决',
    desc: '把重点放在接近路线与出手时机，警戒值与守卫视线决定成败，正面硬拼代价高昂',
    pace: ['中', '慢'], tone: ['严肃', '黑暗'], combat: ['潜行', '战斗'], space: ['平面2D', '立体3D'], scale: ['微观个体'],
    group: 'action',
    tags: ['grim', 'mature', 'tactical', 'third3d', 'realtime'],
    requires: [], bans: [],
    ref: '《忍者印记》《耻辱》'
  },
  {
    name: '连招对战格斗',
    plain: '两名角色在固定场地上互相读招，靠连续输入打出成套动作',
    desc: '时间连续推进，双方随时出招，需要设计出招帧、硬直与连段上限，让高手与新手在同一套动作里找到不同的深度',
    pace: ['快'], tone: ['热血', '严肃'], combat: ['战斗'], space: ['平面2D', '立体3D'], scale: ['微观个体'],
    group: 'action',
    tags: ['realtime', 'twitch', 'competitive', 'local', 'side2d'],
    requires: ['competitive'], bans: [],
    ref: '《街霸》《罪恶装备》'
  },
  {
    name: '横版清版动作',
    plain: '沿横向街道一路推进，成排敌人从两侧围上来逐个打倒',
    desc: '用打击感与人群压迫感推进节奏，同屏敌人数决定战斗的呼吸与场面强度',
    pace: ['快', '中'], tone: ['热血', '荒诞'], combat: ['战斗'], space: ['平面2D'], scale: ['微观个体', '小队'],
    group: 'action',
    tags: ['fast', 'side2d', 'realtime', 'teen', 'small'],
    requires: [], bans: [],
    ref: '《怒之铁拳》《热血硬派》'
  },
  {
    name: '群战割草',
    plain: '一人面对成片杂兵，用大范围招式与连段把人群成片击飞',
    desc: '把敌群当资源，用击飞数量与连段段数喂爽感，据点与敌方武将负责给节奏转折',
    pace: ['快'], tone: ['热血', '荒诞'], combat: ['战斗'], space: ['立体3D', '平面2D'], scale: ['微观个体'],
    group: 'action',
    tags: ['fast', 'third3d', 'realtime', 'teen', 'medium'],
    requires: [], bans: [],
    ref: '《真三国无双》《战国无双》'
  },
  {
    name: '浮空连段动作',
    plain: '把敌人挑到空中，用一长串招式在落地之前把伤害打满',
    desc: '围绕挑空、空中追打与落地衔接设计招式表，评分等级逼迫玩家不断换招而不复读',
    pace: ['快'], tone: ['热血', '荒诞'], combat: ['战斗'], space: ['立体3D'], scale: ['微观个体'],
    group: 'action',
    tags: ['twitch', 'third3d', 'realtime', 'teen', 'small'],
    requires: [], bans: [],
    ref: '《鬼泣》《猎天使魔女》'
  },
  {
    name: '同时部署格斗',
    plain: '双方先各自提交这一回合的动作，再一起结算，靠读招而不是靠反应取胜',
    desc: '把出招、位移与防御写进同一张结算表，让玩家在看不到对手即时动作的情况下预判对方意图',
    pace: ['中', '慢'], tone: ['严肃', '热血'], combat: ['战斗'], space: ['平面2D'], scale: ['微观个体'],
    group: 'action',
    tags: ['simultaneous', 'competitive', 'local', 'side2d', 'small'],
    requires: [], bans: [],
    ref: '《Toribash》《Yomi》'
  },

  // 射击 5
  {
    name: '俯视角弹幕射击',
    plain: '在从上往下的画面里，一边躲开满屏子弹一边清掉敌人',
    desc: '在密集弹雨的缝隙间灵活穿行，精准把控走位与爆发时机清扫满屏敌人',
    pace: ['快'], tone: ['严肃', '荒诞'], combat: ['战斗'], space: ['平面2D'], scale: ['微观个体'],
    group: 'shooter',
    tags: ['twitch', 'fast', 'topdown', 'realtime', 'small'],
    requires: [], bans: [],
    ref: '《挺进地牢》《核子王座》'
  },
  {
    name: '幸存者割草突围',
    plain: '自动开火，玩家只管走位，成百敌人从四面慢慢围拢过来',
    desc: '把成长交给局内升级与武器组合，把操作压力集中在躲避走位与三选一的取舍上',
    pace: ['快'], tone: ['荒诞', '严肃', '黑暗'], combat: ['战斗'], space: ['平面2D'], scale: ['微观个体'],
    group: 'shooter',
    tags: ['fast', 'topdown', 'realtime', 'teen', 'small'],
    requires: [], bans: [],
    ref: '《吸血鬼幸存者》《土豆兄弟》'
  },
  {
    name: '第一人称战术射击',
    plain: '端着枪贴墙推进，一次交火失误就可能让整队重来',
    desc: '强调情报、掩体与射击节奏，关卡要给出绕行与突入两条解法，并让失败代价明确',
    pace: ['快', '中'], tone: ['严肃', '黑暗'], combat: ['战斗'], space: ['立体3D'], scale: ['小队'],
    group: 'shooter',
    tags: ['tactical', 'first3d', 'realtime', 'mature', 'medium'],
    requires: [], bans: [],
    ref: '《彩虹六号》《严阵以待》'
  },
  {
    name: '第三人称掩体射击',
    plain: '贴在矮墙后面移动，露出身子打几枪再缩回来清空走廊',
    desc: '把掩体布局与弹药补给当作关卡的节拍器，逼玩家在推进与换位之间反复做选择',
    pace: ['快', '中'], tone: ['严肃', '热血'], combat: ['战斗'], space: ['立体3D'], scale: ['微观个体'],
    group: 'shooter',
    tags: ['fast', 'third3d', 'realtime', 'teen', 'medium'],
    requires: [], bans: [],
    ref: '《战争机器》《全境封锁》'
  },
  {
    name: '空战狗斗射击',
    plain: '驾驶飞行器抢在对手身后，用角度与速度咬住不放',
    desc: '用速度、高度与机炮提前量描述战斗，让玩家体会咬尾、摆脱与俯冲的完整循环',
    pace: ['快'], tone: ['热血', '严肃'], combat: ['战斗'], space: ['立体3D'], scale: ['微观个体'],
    group: 'shooter',
    tags: ['fast', 'third3d', 'realtime', 'teen', 'medium'],
    requires: [], bans: [],
    ref: '《皇牌空战》《星际火狐》'
  },

  // 平台跳跃 4
  {
    name: '精准平台跳跃',
    plain: '每次起跳都要算准距离与时机，一次失手就要从头再来',
    desc: '精准把控起跳时机、滞空微调与落点衔接，一口气穿过高难机关与断崖',
    pace: ['快'], tone: ['严肃', '轻松', '荒诞'], combat: ['非战斗'], space: ['平面2D'], scale: ['微观个体'],
    group: 'platformer',
    tags: ['fast', 'side2d', 'realtime', 'teen', 'small'],
    requires: [], bans: [],
    ref: '《蔚蓝》《超级肉肉哥》'
  },
  {
    name: '银河恶魔城探索',
    plain: '在连成一片的大地图里走动，拿到新能力后回头打开旧路',
    desc: '在四通八达的连通大地图中自由探索，习得新能力后回头打开原本无法触及的捷径',
    pace: ['快', '中'], tone: ['严肃', '黑暗', '悬疑'], combat: ['战斗'], space: ['平面2D'], scale: ['微观个体'],
    group: 'platformer',
    tags: ['side2d', 'realtime', 'teen', 'medium'],
    requires: [], bans: [],
    ref: '《空洞骑士》《奥日》'
  },
  {
    name: '极限跑酷',
    plain: '沿着预设路线不停奔跑，靠滑铲与蹬墙把速度撑住',
    desc: '把速度当作唯一资源，路线分叉要给出冒险抄近与稳妥兜底两种走法，失误直接损失动量',
    pace: ['快'], tone: ['热血', '严肃'], combat: ['非战斗'], space: ['立体3D', '平面2D'], scale: ['微观个体'],
    group: 'platformer',
    tags: ['fast', 'side2d', 'realtime', 'teen', 'small'],
    requires: [], bans: ['idle'],
    ref: '《镜之边缘》《消逝的光芒》'
  },
  {
    name: '三维收集平台',
    plain: '在立体关卡里到处找路，把散落各处的物件一件件拿全',
    desc: '关卡以收集品分布组织探索动线，每个角落都要给玩家一个值得绕过去的理由',
    pace: ['中', '慢'], tone: ['轻松', '温暖'], combat: ['非战斗', '战斗'], space: ['立体3D'], scale: ['微观个体'],
    group: 'platformer',
    tags: ['family', 'cozy', 'third3d', 'realtime', 'medium'],
    requires: [], bans: [],
    ref: '《超级马力欧 奥德赛》《班卓熊》'
  },

  // 角色扮演 7
  {
    name: '战术回合制战棋',
    plain: '双方轮流行动，在格子上安排走位与出手的先后顺序',
    desc: '在规整的棋盘战场上排兵布阵，围绕射程、掩体、高低差与行动顺序克敌制胜',
    pace: ['慢'], tone: ['严肃', '黑暗'], combat: ['策略', '战斗'], space: ['网格', '平面2D', '立体3D'], scale: ['小队'],
    group: 'rpg',
    tags: ['turnbased', 'tactical', 'iso', 'teen', 'medium'],
    requires: [], bans: [],
    ref: '《陷阵之志》《幽浮》'
  },
  {
    name: '肉鸽牌组构筑',
    plain: '每局从零攒牌，靠精简与连携把一副牌打磨成型',
    desc: '通过每局随机获取与精简卡牌，围绕费用、抽牌与连携效果打磨出强力战术流派',
    pace: ['中', '慢'], tone: ['严肃', '荒诞', '悬疑'], combat: ['策略'], space: ['界面', '网格', '平面2D'], scale: ['微观个体', '小队'],
    group: 'rpg',
    tags: ['turnbased', 'abstract', 'tactical', 'teen', 'small'],
    requires: [], bans: [],
    ref: '《杀戮尖塔》《小丑牌》'
  },
  {
    name: '自走棋阵容博弈',
    plain: '战前买人凑羁绊摆位置，开战后只能看着棋子自动交手',
    desc: '战前招募单位、凑齐羁绊并调整站位，开战后观察自动交锋并针对性复盘变阵',
    pace: ['中', '慢'], tone: ['轻松', '严肃', '荒诞'], combat: ['策略'], space: ['网格', '平面2D'], scale: ['小队'],
    group: 'rpg',
    tags: ['turnbased', 'abstract', 'tactical', 'teen', 'small'],
    requires: [], bans: [],
    ref: '《背包乱斗》《军团战争》'
  },
  {
    name: '骰子策略博弈',
    plain: '每回合掷一次点数，把随机结果分配到不同槽位换取效果',
    desc: '每回合掷出随机点数并分配到不同技能槽，通过改点与连锁把运气转化为必胜局面',
    pace: ['慢'], tone: ['悬疑', '荒诞', '严肃'], combat: ['策略'], space: ['界面', '网格'], scale: ['微观个体'],
    group: 'rpg',
    tags: ['turnbased', 'abstract', 'tactical', 'teen', 'small'],
    requires: [], bans: [],
    ref: '《骰子地下城》《切片与骰子》'
  },
  {
    name: '装备驱动刷宝',
    plain: '反复回到同一批副本，只为掉出属性更好的那一件',
    desc: '用掉落表、词条随机与套装效果驱动重复游玩，难度层级决定收益上限与角色上限',
    pace: ['快', '中'], tone: ['黑暗', '热血'], combat: ['战斗'], space: ['立体3D', '平面2D'], scale: ['微观个体'],
    group: 'rpg',
    tags: ['fast', 'third3d', 'realtime', 'teen', 'large'],
    requires: [], bans: [],
    ref: '《暗黑破坏神》《流放之路》'
  },
  {
    name: '开放世界探索',
    plain: '看到远处一座山就走过去，路上顺手接下几件当地人的委托',
    desc: '用可见的地标与可攀爬的地形引导自发路线，让兴趣点密度与旅途空档共同决定探索欲望',
    pace: ['中', '慢'], tone: ['温暖', '严肃', '热血'], combat: ['战斗', '非战斗'], space: ['立体3D'], scale: ['微观个体'],
    group: 'rpg',
    tags: ['third3d', 'realtime', 'epic', 'teen', 'large'],
    requires: [], bans: [],
    ref: '《塞尔达传说 旷野之息》《艾尔登法环》'
  },
  {
    name: '半即时小队战斗',
    plain: '队伍与敌人的出手都挂在同一条行动条上，条满才能选招出手',
    desc: '时间持续流动，每名角色的行动条按速度累积，满了暂停选招，出手后重新累积',
    pace: ['中'], tone: ['热血', '严肃'], combat: ['战斗'], space: ['平面2D', '立体3D'], scale: ['小队'],
    group: 'rpg',
    tags: ['atb', 'tactical', 'teen', 'third3d', 'medium'],
    requires: [], bans: [],
    ref: '《最终幻想 四》'
  },

  // 模拟经营与建造 6
  {
    name: '自动化工厂建造',
    plain: '铺设传送带与加工机器，让原料沿着产线自己变成成品',
    desc: '搭建采集、输送、加工与分拣产线，不断排查拥堵瓶颈让整套工业系统自动高效运转',
    pace: ['慢', '中'], tone: ['严肃', '轻松'], combat: ['非战斗', '策略'], space: ['平面2D', '网格', '立体3D'], scale: ['宏观建造'],
    group: 'management',
    tags: ['tactical', 'topdown', 'realtime', 'teen', 'large'],
    requires: [], bans: [],
    ref: '《异星工厂》《戴森球计划》'
  },
  {
    name: '模拟经营调度',
    plain: '管人管钱管场地，让一间店在收支平衡里一直转下去',
    desc: '统筹有限的人力、资金与设施运转，时间持续推进，随时可以暂停调度，在收支平衡与突发状况间稳住大局',
    pace: ['慢', '中'], tone: ['轻松', '荒诞', '严肃'], combat: ['非战斗', '策略'], space: ['平面2D', '网格', '界面'], scale: ['宏观建造'],
    group: 'management',
    tags: ['idle', 'abstract', 'rtwp', 'family', 'small'],
    requires: [], bans: [],
    ref: '《双点医院》《迷你地铁》'
  },
  {
    name: '塔防策略布局',
    plain: '在路口摆炮塔，用射程与地形把一波波敌人拦下',
    desc: '在有限地形上规划防线与炮塔组合，利用射程交叉与地形延阻拦住波次来敌',
    pace: ['中'], tone: ['严肃', '轻松', '荒诞'], combat: ['策略'], space: ['平面2D', '网格', '立体3D'], scale: ['宏观建造'],
    group: 'management',
    tags: ['tactical', 'topdown', 'realtime', 'teen', 'small'],
    requires: [], bans: [],
    ref: '《王国保卫战》《穹顶守护者》'
  },
  {
    name: '殖民地营地求生',
    plain: '给每个成员派活，在缺粮与内讧之间把营地撑住',
    desc: '合理分配营地成员的劳作、口粮与防务，时间持续推进并可随时暂停排班，在极端气候与内部矛盾中带领众人活下去',
    pace: ['慢', '中'], tone: ['严肃', '黑暗'], combat: ['策略'], space: ['平面2D', '网格'], scale: ['宏观建造', '小队'],
    group: 'management',
    tags: ['grim', 'tactical', 'topdown', 'rtwp', 'medium'],
    requires: [], bans: [],
    ref: '《环世界》《缺氧》'
  },
  {
    name: '生态沙盒培育',
    plain: '把荒地一块块修复，再引进植物与动物看它们自己繁衍',
    desc: '在荒芜地块上播撒种子、引入水文与生物链，时间持续推进，可暂停下来观察并引导一片生机盎然的自然生态',
    pace: ['慢'], tone: ['轻松'], combat: ['非战斗'], space: ['平面2D', '网格', '立体3D'], scale: ['宏观建造'],
    group: 'management',
    tags: ['cozy', 'family', 'topdown', 'rtwp', 'small'],
    requires: [], bans: ['twitch'],
    ref: '《伊始之地》《筑梦颂》'
  },
  {
    name: '竞技体育经营',
    plain: '管一支队伍的训练、转会与赛程，把赛季成绩一点点抬上去',
    desc: '把训练、体能、伤病与战术风格做成可调配的资源，让每场比赛的结果都能追溯到赛季决策',
    pace: ['慢', '中'], tone: ['热血', '轻松'], combat: ['非战斗', '策略'], space: ['界面', '网格'], scale: ['宏观建造'],
    group: 'management',
    tags: ['tactical', 'abstract', 'turnbased', 'family', 'medium'],
    requires: [], bans: [],
    ref: '《足球经理》《赛车经理》'
  },

  // 解谜 5
  {
    name: '悬疑解谜推理',
    plain: '翻查现场与证词，用互相矛盾的细节指出唯一的真相',
    desc: '仔细勘察现场细节、比对证词与时间线，揪出前后矛盾的破绽还原事件真相',
    pace: ['慢'], tone: ['悬疑', '严肃', '黑暗'], combat: ['非战斗'], space: ['界面', '平面2D', '立体3D'], scale: ['微观个体'],
    group: 'puzzle',
    tags: ['tactical', 'abstract', 'grim', 'teen', 'small'],
    requires: [], bans: [],
    ref: '《奥伯拉丁的回归》《金偶像谜案》'
  },
  {
    name: '规则改写推箱解谜',
    plain: '推动场景里的方块，改写这一关生效的物理法则',
    desc: '通过推动或拼接场景里的规则块，直接改写当前关卡的物理法则与通关条件',
    pace: ['慢'], tone: ['轻松', '悬疑', '荒诞'], combat: ['非战斗'], space: ['网格', '平面2D'], scale: ['微观个体'],
    group: 'puzzle',
    tags: ['tactical', 'flat2d', 'turnbased', 'family', 'small'],
    requires: [], bans: [],
    ref: '《Baba Is You》《帕特里克的箱子》'
  },
  {
    name: '时间循环解谜',
    plain: '反复回到同一段时间的起点，靠记住规律找到破局步骤',
    desc: '在反复重来的固定时间段内记住NPC行程与机关规律，利用信息差一步步打破循环',
    pace: ['慢', '中'], tone: ['悬疑', '严肃'], combat: ['非战斗', '潜行'], space: ['平面2D', '立体3D', '界面'], scale: ['微观个体'],
    group: 'puzzle',
    tags: ['tactical', 'teen', 'small'],
    requires: [], bans: [],
    ref: '《星际拓荒》《十二分钟》'
  },
  {
    name: '异常观测找茬',
    plain: '盯着看似正常的通道与画面，把不对劲的细节一个个挑出来',
    desc: '反复巡检看似正常的场景或监控画面，及时揪出细微违和并按规程冷静处置',
    pace: ['慢', '中'], tone: ['悬疑', '黑暗'], combat: ['非战斗'], space: ['立体3D', '界面', '平面2D'], scale: ['微观个体'],
    group: 'puzzle',
    tags: ['horror', 'mature', 'first3d', 'realtime', 'small'],
    requires: [], bans: [],
    ref: '《8号出口》《我在值班》'
  },
  {
    name: '消除益智',
    plain: '让三个以上同样的方块连成一片消掉，靠连锁与位置把分数堆上去',
    desc: '一步一结算，把消除判定、连锁倍率与步数限制算清，让每一步都要权衡眼前得分与后续可用的盘面',
    pace: ['中', '慢'], tone: ['轻松', '温暖'], combat: ['非战斗'], space: ['界面', '网格'], scale: ['微观个体'],
    group: 'puzzle',
    tags: ['family', 'abstract', 'turnbased', 'micro', 'cozy'],
    requires: [], bans: [],
    ref: '《俄罗斯方块》《糖果传奇》'
  },

  // 潜行与生存 4
  {
    name: '潜行渗透窃密',
    plain: '绕开守卫与监控，把目标物件拿走再沿路退出去',
    desc: '不靠正面冲突，而是靠观察安保漏洞、绕开监控与调虎离山窃取核心机密后脱身',
    pace: ['中', '慢'], tone: ['悬疑', '严肃'], combat: ['潜行', '非战斗'], space: ['平面2D', '立体3D', '网格'], scale: ['微观个体'],
    group: 'stealth',
    tags: ['tactical', 'third3d', 'realtime', 'teen', 'medium'],
    requires: [], bans: [],
    ref: '《隐形公司》《枪口》'
  },
  {
    name: '搜打撤战术行动',
    plain: '带着有限装备进场搜刮，装满背包后再想办法活着离开',
    desc: '携带有限装备深入高危禁区搜刮高价值物资，并在局势失控前活着抵达撤离点',
    pace: ['快', '中'], tone: ['严肃', '黑暗'], combat: ['战斗', '潜行'], space: ['平面2D', '立体3D'], scale: ['微观个体', '小队'],
    group: 'stealth',
    tags: ['tactical', 'first3d', 'realtime', 'mature', 'medium'],
    requires: [], bans: [],
    ref: '《逃离塔科夫》《零希沃特》'
  },
  {
    name: '生存建造营地',
    plain: '白天收集材料搭庇护所，夜里挡住所外过来的威胁',
    desc: '在严酷环境中搜集材料、搭建庇护设施并维持基础生存指标，抵御周期性危机',
    pace: ['中', '慢'], tone: ['严肃', '黑暗', '轻松'], combat: ['策略', '战斗'], space: ['平面2D', '立体3D', '网格'], scale: ['微观个体', '宏观建造'],
    group: 'stealth',
    tags: ['grim', 'tactical', 'topdown', 'realtime', 'medium'],
    requires: [], bans: [],
    ref: '《饥荒》《冰汽时代》'
  },
  {
    name: '恐怖追逐逃亡',
    plain: '被一个追不上的东西盯上，只能躲、绕、关门，把距离一点点拉开',
    desc: '让追击者始终可见或可听，用资源有限的手电、障碍与藏身点把恐惧压在持续的追赶里',
    pace: ['快', '中'], tone: ['黑暗', '压抑'], combat: ['潜行', '非战斗'], space: ['立体3D'], scale: ['微观个体'],
    group: 'stealth',
    tags: ['horror', 'mature', 'first3d', 'realtime', 'small'],
    requires: [], bans: [],
    ref: '《逃生》《黎明杀机》'
  },

  // 竞速与体育 3
  {
    name: '竞速赛车',
    plain: '在同一条赛道上反复跑圈，用更快的过弯线路压掉时间',
    desc: '把赛道弯道当作题面，让车辆调校与走线共同决定圈速，名次只是顺带的结果',
    pace: ['快'], tone: ['热血', '轻松'], combat: ['非战斗'], space: ['立体3D'], scale: ['微观个体'],
    group: 'sports',
    tags: ['fast', 'third3d', 'realtime', 'family', 'medium'],
    requires: [], bans: [],
    ref: '《GT 赛车》《极限竞速》'
  },
  {
    name: '球类对抗',
    plain: '两队争一个球，靠传球路线与跑位把球送进对方门里',
    desc: '规则要一眼看懂，胜负由队友配合与临场判断决定，操作精度只占次要位置',
    pace: ['快'], tone: ['热血', '轻松'], combat: ['非战斗'], space: ['立体3D'], scale: ['小队'],
    group: 'sports',
    tags: ['competitive', 'local', 'third3d', 'realtime'],
    requires: [], bans: [],
    ref: '《火箭联盟》《实况足球》'
  },
  {
    name: '极限运动挑战',
    plain: '踩着滑板或雪板冲下坡道，在空中拼出一整套动作',
    desc: '把动作组合与落地稳定性做成风险曲线，场地设计要给出多条难度不同的挑战路线',
    pace: ['快'], tone: ['热血', '荒诞'], combat: ['非战斗'], space: ['立体3D'], scale: ['微观个体'],
    group: 'sports',
    tags: ['fast', 'third3d', 'realtime', 'teen', 'medium'],
    requires: [], bans: [],
    ref: '《托尼霍克职业滑板》《极限滑雪》'
  },

  // 休闲派对与节奏 3
  {
    name: '节奏动作闯关',
    plain: '跟着音乐节拍移动与出手，踩准鼓点才有收益',
    desc: '紧跟背景节拍执行移动、闪避与攻击，踩准鼓点维持连击并打出高额收益',
    pace: ['快'], tone: ['轻松', '荒诞', '严肃'], combat: ['战斗', '非战斗'], space: ['平面2D', '网格'], scale: ['微观个体'],
    group: 'party',
    tags: ['fast', 'side2d', 'realtime', 'small'],
    requires: [], bans: [],
    ref: '《节奏地牢》《完美音浪》'
  },
  {
    name: '物理沙盒机关',
    plain: '用重力与杠杆搭出装置，让它在关卡里替你完成任务',
    desc: '利用重力、杠杆、反弹与连锁碰撞搭建奇妙装置，物理实时演算，可以暂停调整后用天马行空的方式达成目标',
    pace: ['中'], tone: ['轻松', '荒诞'], combat: ['非战斗'], space: ['平面2D', '立体3D'], scale: ['微观个体', '宏观建造'],
    group: 'party',
    tags: ['comedy', 'family', 'flat2d', 'rtwp', 'small'],
    requires: [], bans: [],
    ref: '《围攻》《桥梁建筑师》'
  },
  {
    name: '聚会小游戏合集',
    plain: '一局只有几分钟，几组人轮流玩不同规则的抢分项目',
    desc: '每条规则只讲一句话，胜负在一分钟内见分晓，让换人比继续玩更吸引人',
    pace: ['快', '中'], tone: ['轻松', '荒诞'], combat: ['非战斗', '战斗'], space: ['平面2D', '界面'], scale: ['微观个体', '小队'],
    group: 'party',
    tags: ['comedy', 'family', 'local', 'competitive', 'small'],
    requires: ['local'], bans: [],
    ref: '《马力欧派对》《胡闹厨房》'
  },

  // 叙事与互动 3
  {
    name: '叙事分支抉择',
    plain: '在对话与事件里做选择，看着后果一路滚动下去',
    desc: '在充满道德与利益权衡的对话与事件中做出决定，亲眼见证每个选择引发的连锁后果',
    pace: ['慢'], tone: ['悬疑', '严肃', '轻松', '黑暗'], combat: ['非战斗'], space: ['界面', '平面2D'], scale: ['微观个体'],
    group: 'narrative',
    tags: ['tragic', 'mature', 'abstract', 'small'],
    requires: [], bans: [],
    ref: '《请出示证件》《王权》'
  },
  {
    name: '桌面系统推理',
    plain: '在拟真电脑的窗口与命令行之间翻找，拼出一段往事',
    desc: '在拟真的老式电脑窗口、邮件、数据库与终端指令间切换，抽丝剥茧挖出秘密',
    pace: ['慢'], tone: ['悬疑', '严肃', '荒诞'], combat: ['非战斗'], space: ['界面'], scale: ['微观个体'],
    group: 'narrative',
    tags: ['tactical', 'abstract', 'turnbased', 'teen', 'small'],
    requires: [], bans: [],
    ref: '《她的故事》《全网公敌》'
  },
  {
    name: '互动影像叙事',
    plain: '看着真人拍好的画面，在关键处按下选择，剧情随之拐向另一条路',
    desc: '把分支写进实拍脚本与剪辑点，让每次选择都能落到具体镜头，而不是只改一句旁白',
    pace: ['慢'], tone: ['悬疑', '压抑', '温暖'], combat: ['非战斗'], space: ['界面'], scale: ['微观个体'],
    group: 'narrative',
    tags: ['mature', 'small', 'tragic'],
    requires: [], bans: [],
    ref: '《暴雨》《晚班》'
  },

  // 策略与战棋 6
  {
    name: '回合制大战略',
    plain: '按回合铺开城市、军队与外交，用几十个回合把一张世界地图吃下来',
    desc: '把探索、扩张、开发与征服拆成回合内的取舍，让每回合的指令排布决定几十回合后的版图与胜负',
    pace: ['慢'], tone: ['严肃', '热血'], combat: ['策略'], space: ['网格', '平面2D'], scale: ['宏观建造'],
    group: 'strategy',
    tags: ['turnbased', 'tactical', 'topdown', 'medium', 'epic'],
    requires: [], bans: [],
    ref: '《文明》《无尽空间》'
  },
  {
    name: '即时战略指挥',
    plain: '一边采矿造兵一边指挥部队，在几秒内决定先出什么、先打哪里',
    desc: '把经济曲线与兵力投放绑在同一秒表上，让骚扰、开矿与主力决战构成同一条操作压力链',
    pace: ['快', '中'], tone: ['严肃', '热血'], combat: ['策略', '战斗'], space: ['平面2D', '立体3D'], scale: ['小队', '宏观建造'],
    group: 'strategy',
    tags: ['realtime', 'tactical', 'topdown', 'online', 'medium'],
    requires: [], bans: [],
    ref: '《星际争霸》《帝国时代》'
  },
  {
    name: '回合制指令战斗',
    plain: '轮到谁就下一条指令，选技能、选目标、选站位，然后一起看伤害数字',
    desc: '把伤害、命中与行动顺序写成可读的公式，让玩家在菜单里算清收益再按下确认',
    pace: ['慢'], tone: ['热血', '严肃'], combat: ['战斗', '策略'], space: ['界面', '网格'], scale: ['小队'],
    group: 'strategy',
    tags: ['turnbased', 'tactical', 'abstract', 'teen', 'small'],
    requires: [], bans: [],
    ref: '《女神异闻录》《暗喻幻想》'
  },
  {
    name: '兵棋推演',
    plain: '在六角格地图上按回合调动算子，用补给线与地形把对手的部队围死',
    desc: '把补给、士气、视野与地形加成写进规则表，让每一步调动都要先算清几回合后的态势',
    pace: ['慢'], tone: ['严肃', '黑暗'], combat: ['策略'], space: ['网格'], scale: ['小队', '宏观建造'],
    group: 'strategy',
    tags: ['turnbased', 'tactical', 'iso', 'grim', 'medium'],
    requires: [], bans: [],
    ref: '《钢铁雄心》《统一指挥》'
  },
  {
    name: '行动条战棋',
    plain: '棋子在一条连续推进的行动条上抢出手，位置与速度一起决定谁先动',
    desc: '时间连续推进，每枚棋子的行动条按速度累积，满格才可行动，插队技能会改变后续顺序',
    pace: ['中', '慢'], tone: ['严肃'], combat: ['策略'], space: ['网格'], scale: ['小队'],
    group: 'strategy',
    tags: ['atb', 'tactical', 'topdown', 'teen', 'medium'],
    requires: [], bans: [],
    ref: '《格兰蒂亚》'
  },
  {
    name: '同步计划战棋',
    plain: '双方同时给全部单位写指令，写完一起播放，看不到对方这一步的安排',
    desc: '双方在同一时刻提交整段指令，提交后一起结算，任何一方都看不到对方的选择',
    pace: ['中', '慢'], tone: ['严肃'], combat: ['策略'], space: ['网格', '平面2D'], scale: ['小队'],
    group: 'strategy',
    tags: ['simultaneous', 'competitive', 'tactical', 'topdown', 'small'],
    requires: [], bans: [],
    ref: '《冰封触点》'
  },

  // 牌桌与推理 4
  {
    name: '集换卡牌对战',
    plain: '赛前组一套牌，赛中按费用一点点打出去，用连携压过对手的场面',
    desc: '围绕费用曲线、手牌资源与关键张的时机设计对局，让构筑与出牌顺序共同决定胜负',
    pace: ['中', '慢'], tone: ['严肃', '荒诞'], combat: ['策略'], space: ['界面'], scale: ['微观个体'],
    group: 'cardtable',
    tags: ['turnbased', 'abstract', 'competitive', 'online', 'small'],
    requires: [], bans: [],
    ref: '《万智牌》《炉石传说》'
  },
  {
    name: '桌面棋盘对弈',
    plain: '双方在固定棋盘上轮流落子，用开局套路与中盘计算换取终局优势',
    desc: '规则要少到一眼记全，深度来自子力交换与位置价值，界面只需把棋盘与计时讲清楚',
    pace: ['慢'], tone: ['严肃', '轻松'], combat: ['策略'], space: ['网格', '界面'], scale: ['微观个体'],
    group: 'cardtable',
    tags: ['turnbased', 'abstract', 'competitive', 'family', 'micro'],
    requires: [], bans: [],
    ref: '《围棋》《国际象棋》'
  },
  {
    name: '社交推理投票',
    plain: '一群人里混着内鬼，靠发言、行动与投票把可疑的人一个个推出去',
    desc: '把信息不对称写进每轮发言与行动，让投票既惩罚说谎也惩罚误判，节奏压在十五分钟内',
    pace: ['中'], tone: ['悬疑', '荒诞', '轻松'], combat: ['非战斗'], space: ['界面'], scale: ['小队'],
    group: 'cardtable',
    tags: ['online', 'competitive', 'abstract', 'comedy', 'small'],
    requires: [], bans: [],
    ref: '《狼人杀》《太空狼人杀》'
  },
  {
    name: '同时出牌对战',
    plain: '双方每轮同时扣下一张牌，一起翻开比大小再结算这一轮',
    desc: '双方在同一时刻选牌并锁定，翻开后一起结算，先手方拿不到后手方的选择信息',
    pace: ['中'], tone: ['轻松', '严肃'], combat: ['策略'], space: ['界面', '平面2D'], scale: ['微观个体'],
    group: 'cardtable',
    tags: ['simultaneous', 'competitive', 'online', 'abstract', 'small'],
    requires: [], bans: [],
    ref: '《Yomi》'
  },

  // 联机对抗与协作 4
  {
    name: '大逃杀缩圈',
    plain: '几十人空投到一张岛上，边搜装备边躲毒圈，最后只剩一个人站着',
    desc: '用不断收缩的安全区逼出遭遇战，把落地搜刮、转移路线与最终对决串成一条递减的生存曲线',
    pace: ['快'], tone: ['热血', '严肃', '压抑'], combat: ['战斗'], space: ['立体3D'], scale: ['微观个体'],
    group: 'multiplayer',
    tags: ['online', 'competitive', 'third3d', 'realtime', 'medium'],
    requires: [], bans: [],
    ref: '《绝地求生》《堡垒之夜》'
  },
  {
    name: '多人合作射击',
    plain: '几个人分工推进，一人架枪一人绕后，把成群的敌人一层层清掉',
    desc: '把兵种、弹药与复活资源分给不同角色，让队伍必须互相补位才能撑过一波波攻势',
    pace: ['快'], tone: ['热血', '严肃'], combat: ['战斗'], space: ['立体3D'], scale: ['小队'],
    group: 'multiplayer',
    tags: ['online', 'realtime', 'teen', 'medium'],
    requires: [], bans: [],
    ref: '《求生之路》《深岩银河》'
  },
  {
    name: '团队分工对抗',
    plain: '两队各带不同职责上场，有人负责开路有人负责断后，靠配合换掉对方',
    desc: '把胜负绑在职责互补上，单个位置再强也无法独立成事，逼迫队伍在赛前就分好工',
    pace: ['快', '中'], tone: ['热血', '严肃'], combat: ['战斗', '策略'], space: ['立体3D'], scale: ['小队'],
    group: 'multiplayer',
    tags: ['online', 'competitive', 'third3d', 'realtime', 'medium'],
    requires: [], bans: [],
    ref: '《守望先锋》《军团要塞2》'
  },
  {
    name: '行动条竞技对战',
    plain: '双方各有一条行动条，谁先填满谁先出手，途中可以用技能插队',
    desc: '时间连续推进，行动条按角色速度累积，满格才能出手，插队与打断改变同一时间轴的顺序',
    pace: ['快', '中'], tone: ['热血'], combat: ['战斗'], space: ['平面2D', '立体3D'], scale: ['微观个体'],
    group: 'multiplayer',
    tags: ['atb', 'competitive', 'online', 'twitch', 'medium'],
    requires: [], bans: [],
    ref: '《最终幻想 纷争》'
  },

  // 生活模拟与养成 4
  {
    name: '放置挂机成长',
    plain: '关掉游戏角色还在打怪，回来收资源再升级，下一次离线产出更高',
    desc: '把成长写成随时间自然累积的曲线，离线也在推进，让玩家每次回来只需做几次升级选择就能看到明显跃迁',
    pace: ['慢'], tone: ['轻松', '荒诞'], combat: ['非战斗'], space: ['界面'], scale: ['宏观建造'],
    group: 'life_sim',
    tags: ['idle', 'abstract', 'realtime', 'family', 'small'],
    requires: [], bans: [],
    ref: '《放置奇兵》《饼干点点乐》'
  },
  {
    name: '农场种植经营',
    plain: '翻地、播种、浇水、收获，把一块空地慢慢变成能持续产出的农场',
    desc: '用季节、作物周期与体力限制安排每日流程，时间按天连续推进，让扩张与休整在同一份日程里互相挤压',
    pace: ['慢'], tone: ['温暖', '轻松'], combat: ['非战斗'], space: ['平面2D', '网格'], scale: ['宏观建造'],
    group: 'life_sim',
    tags: ['cozy', 'family', 'topdown', 'realtime', 'small'],
    requires: [], bans: [],
    ref: '《星露谷物语》《牧场物语》'
  },
  {
    name: '模拟驾驶',
    plain: '坐在驾驶座上盯着仪表与后视镜，把一辆车稳稳开到目的地',
    desc: '把油门、刹车与路况反馈做成可读的物理，让玩家在遵守规则与赶时间之间反复取舍',
    pace: ['中', '慢'], tone: ['轻松', '严肃'], combat: ['非战斗'], space: ['立体3D'], scale: ['微观个体'],
    group: 'life_sim',
    tags: ['realtime', 'third3d', 'family', 'medium'],
    requires: [], bans: [],
    ref: '《欧洲卡车模拟》《雪地奔驰》'
  },
  {
    name: '钓鱼与采集',
    plain: '抛竿等鱼咬钩，顺手把路边的草药与矿石收进背包',
    desc: '把等待、观察与手感判断做成采集的核心，让每一次收获都对应一段安静的野外节奏',
    pace: ['慢'], tone: ['温暖', '轻松'], combat: ['非战斗'], space: ['立体3D', '平面2D'], scale: ['微观个体'],
    group: 'life_sim',
    tags: ['cozy', 'family', 'third3d', 'realtime', 'small'],
    requires: [], bans: [],
    ref: '《钓鱼模拟世界》《月光水岸》'
  }
];

if (typeof module !== 'undefined') module.exports = window.GIG.data.genre;
