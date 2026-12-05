// 地图与关卡结构（level）：20 条
// 旧版 map 13 条全部迁入，关卡形态描述保留，仅按契约补充 plain 与标记。
if (typeof window === 'undefined') { global.window = {}; }

window.GIG = window.GIG || {};
window.GIG.data = window.GIG.data || {};
window.GIG.data.level = [
  {
    name: '手工箱庭连通地图',
    plain: '一整块立体空间被打磨成一环扣一环的通路，走通了会绕回原点',
    desc: '精雕细琢的立体箱庭结构，区域之间藏满单向捷径门，探索越深越感叹设计精妙',
    pace: ['中', '慢', '快'], tone: ['严肃', '黑暗', '悬疑', '轻松'], combat: ['战斗', '潜行', '非战斗'], space: ['平面2D', '立体3D'], scale: ['微观个体'],
    tags: ['third3d', 'medium'],
    requires: [], bans: [],
    ref: '《黑暗之魂》《空洞骑士》'
  },
  {
    name: '程序化房间网格',
    plain: '每次开局重新拼接的一块块格子，顺序与内容都不重复',
    desc: '每次开局随机拼接的房间矩阵，包含战斗房、商店、隐藏密室与关底首领房',
    pace: ['快', '中'], tone: ['严肃', '黑暗', '荒诞'], combat: ['战斗', '策略', '潜行'], space: ['平面2D', '网格'], scale: ['微观个体', '小队'],
    tags: ['topdown', 'small'],
    requires: [], bans: [],
    ref: '《挺进地牢》《以撒的结合》'
  },
  {
    name: '垂直分层升降梯结构',
    plain: '靠电梯与竖井串起上下若干层，越往下走环境越陌生',
    desc: '由电梯、竖井与楼梯串联的多层建筑，每深入或攀升一层都会面临全新生态与规则',
    pace: ['中', '慢'], tone: ['严肃', '黑暗', '悬疑'], combat: ['潜行', '战斗', '策略', '非战斗'], space: ['平面2D', '立体3D'], scale: ['微观个体', '宏观建造'],
    tags: ['side2d', 'medium'],
    requires: [], bans: [],
    ref: '《控制》《生化危机》'
  },
  {
    name: '时间驱动动态演变地图',
    plain: '同一块区域在不同时段长得不一样，路线要跟着时间改',
    desc: '随着游戏内时间推移，潮汐涨落、门禁开关与NPC行程会让同一张地图呈现截然不同面貌',
    pace: ['慢', '中'], tone: ['悬疑', '严肃', '黑暗'], combat: ['非战斗', '潜行', '策略'], space: ['平面2D', '立体3D', '网格'], scale: ['微观个体'],
    tags: ['third3d', 'small'],
    requires: [], bans: [],
    ref: '《星际拓荒》《十二分钟》'
  },
  {
    name: '树状分叉节点路线图',
    plain: '一路往上挑路走，每个岔口只给一种类型的遭遇',
    desc: '类似爬塔的分支路线选择图，每次推进都要在战斗、奇遇、休整与精英挑战间权衡',
    pace: ['慢', '中'], tone: ['严肃', '荒诞', '悬疑'], combat: ['策略'], space: ['界面', '网格'], scale: ['微观个体', '小队'],
    tags: ['abstract', 'small'],
    requires: [], bans: [],
    ref: '《杀戮尖塔》《火焰纹章 风花雪月》'
  },
  {
    name: '紧凑单屏谜题房间',
    plain: '一屏之内放完全部线索与机关，不用跑图也躲不开',
    desc: '每一关都是一间浓缩精华的单屏密室，所有机关线索尽收眼底，零跑图冗余',
    pace: ['慢', '中'], tone: ['轻松', '悬疑', '荒诞'], combat: ['非战斗', '策略'], space: ['平面2D', '网格'], scale: ['微观个体'],
    tags: ['flat2d', 'micro'],
    requires: [], bans: [],
    ref: '《帕特里克的箱子》《糖豆人》'
  },
  {
    name: '大本营辐射式多区域',
    plain: '出门去不同方向的高危区域，回来再在基地里整备',
    desc: '以安全大本营为中心向四周辐射多个高危区域，每次外出搜刮后带回基地整备升级',
    pace: ['中', '慢'], tone: ['严肃', '黑暗', '轻松'], combat: ['战斗', '策略', '潜行', '非战斗'], space: ['平面2D', '立体3D', '网格'], scale: ['微观个体', '小队', '宏观建造'],
    tags: ['iso', 'medium'],
    requires: [], bans: [],
    ref: '《幽浮》《暗黑地牢》'
  },
  {
    name: '双层表里镜像迷宫',
    plain: '两张图一一对应，一边堵死的路在另一边能走通',
    desc: '表面世界与镜像里世界一一对应，一侧被堵死的绝路往往能在另一侧找到绕行通道',
    pace: ['慢', '中'], tone: ['悬疑', '黑暗', '严肃'], combat: ['非战斗', '潜行'], space: ['平面2D', '网格'], scale: ['微观个体'],
    tags: ['flat2d', 'small'],
    requires: [], bans: [],
    ref: '《寂静岭》《塞尔达传说 众神的三角力量》'
  },
  {
    name: '多窗口虚拟文件系统',
    plain: '在层层文件夹与终端之间翻找，把散落的信息对上号',
    desc: '由层层嵌套的文件夹、加密数据库、聊天记录与终端构成的数字迷宫',
    pace: ['慢'], tone: ['悬疑', '严肃', '荒诞'], combat: ['非战斗'], space: ['界面'], scale: ['微观个体'],
    tags: ['abstract', 'micro'],
    requires: [], bans: [],
    ref: '《她的故事》《全网公敌》'
  },
  {
    name: '多楼层立体安保大楼',
    plain: '同一栋楼有好几条潜入路线，通风管与巡逻走廊都能走',
    desc: '包含通风管、监控室、金库与巡逻走廊的严密建筑，提供多条截然不同的渗透路线',
    pace: ['慢', '中'], tone: ['严肃', '悬疑'], combat: ['潜行', '策略'], space: ['平面2D', '立体3D', '网格'], scale: ['微观个体', '小队'],
    tags: ['iso', 'medium'],
    requires: [], bans: [],
    ref: '《收获日》《杀手》'
  },
  {
    name: '流动传送带工厂网格',
    plain: '一块平整的工业地块，矿脉与水口的位置决定了产线怎么排',
    desc: '方正平整且预留矿脉与水口的工业地块，专为高效排布产线与物流枢纽而生',
    pace: ['慢', '中'], tone: ['严肃', '轻松'], combat: ['策略', '非战斗'], space: ['平面2D', '网格'], scale: ['宏观建造'],
    tags: ['topdown', 'medium'],
    requires: [], bans: [],
    ref: '《异星工厂》《戴森球计划》'
  },
  {
    name: '宏大首领专属决斗场',
    plain: '没有杂兵路，进场就是一场地形各异的强敌单挑',
    desc: '剔除冗长杂兵跑图，每一关都是地形机关各具特色的强敌一对一决斗舞台',
    pace: ['快', '中'], tone: ['严肃', '黑暗'], combat: ['战斗'], space: ['立体3D', '平面2D'], scale: ['微观个体'],
    tags: ['third3d', 'small'],
    requires: [], bans: [],
    ref: '《只狼》《旺达与巨像》'
  },
  {
    name: '多机位分区域监控网',
    plain: '设施被切成若干扇区，玩家在控制室里切画面看全局',
    desc: '将庞大设施切分为十余个相互连通的监控扇区，玩家在控制室里统筹全局动向',
    pace: ['慢', '中'], tone: ['悬疑', '黑暗', '严肃'], combat: ['非战斗', '策略', '潜行'], space: ['界面', '立体3D'], scale: ['微观个体', '宏观建造'],
    tags: ['abstract', 'medium'],
    requires: [], bans: [],
    ref: '《五夜惊魂》《信号》'
  },
  {
    name: '环形赛道与检查点',
    plain: '一条首尾相接的跑线，按固定顺序把全程跑完',
    desc: '用弯道半径与路面宽度控制难度，检查点位置决定超车的收益与失误的代价',
    pace: ['快'], tone: ['热血', '轻松'], combat: ['非战斗'], space: ['立体3D'], scale: ['微观个体'],
    tags: ['fast', 'third3d', 'medium'],
    requires: [], bans: [],
    ref: '《GT 赛车》《极限竞速》'
  },
  {
    name: '开放世界分区岛屿',
    plain: '地图被切成几块，每块的生态与敌人强度都不一样',
    desc: '用分区控制探索顺序与难度曲线，区域之间保留可自由往返的交通线',
    pace: ['中', '慢'], tone: ['温暖', '热血', '悬疑'], combat: ['战斗', '非战斗', '潜行'], space: ['立体3D'], scale: ['微观个体'],
    tags: ['epic', 'third3d', 'large'],
    requires: [], bans: [],
    ref: '《塞尔达传说 旷野之息》《巫师三》'
  },
  {
    name: '单向推进走廊',
    plain: '路线只有一条，玩家从一端走到另一端，回头没有门',
    desc: '用不可回退的走廊制造紧张感，每段走廊只讲一件事，节奏由门与转角控制',
    pace: ['快'], tone: ['黑暗', '压抑'], combat: ['战斗', '潜行'], space: ['立体3D'], scale: ['微观个体'],
    tags: ['fast', 'first3d', 'medium'],
    requires: [], bans: [],
    ref: '《毁灭战士》《死亡空间》'
  },
  {
    name: '逐层攀登塔楼',
    plain: '从底层一层层往上打，每层的敌人与机关各不相同',
    desc: '用楼层表示难度阶梯，每层给出固定资源与出口，登顶过程本身构成难度曲线',
    pace: ['快', '中'], tone: ['热血', '荒诞'], combat: ['战斗', '策略'], space: ['平面2D', '网格'], scale: ['微观个体'],
    tags: ['flat2d', 'small'],
    requires: [], bans: [],
    ref: '《哈迪斯》《杀戮尖塔》'
  },
  {
    name: '可破坏地形战场',
    plain: '掩体与墙体都能被打穿，交火一会儿地形就变了样',
    desc: '把地形可破坏当作战术变量，让爆破与塌方随时改掉掩体的优势方向',
    pace: ['快', '中'], tone: ['严肃'], combat: ['战斗'], space: ['立体3D'], scale: ['小队'],
    tags: ['tactical', 'first3d', 'medium'],
    requires: [], bans: [],
    ref: '《战地》《彩虹六号》'
  },
  {
    name: '潮汐水位变化关卡',
    plain: '水面随时间涨落，能走的路在不同时段并不一样',
    desc: '用涨落周期切分关卡的可达区域，玩家要按时间表安排探索、搬运与撤退',
    pace: ['慢', '中'], tone: ['悬疑', '温暖'], combat: ['非战斗', '潜行'], space: ['平面2D'], scale: ['微观个体'],
    tags: ['flat2d', 'small'],
    requires: [], bans: [],
    ref: '《深海迷航》《洪潮之焰》'
  },
  {
    name: '双人分屏竞技场',
    plain: '两名玩家各占一半画面，在对称场地里互相攻击',
    desc: '两块画面共享同一套规则，场地对称保证公平，分屏边界就是视线限制',
    pace: ['快'], tone: ['荒诞', '热血'], combat: ['战斗'], space: ['平面2D'], scale: ['微观个体'],
    tags: ['competitive', 'local', 'side2d', 'small'],
    requires: ['local'], bans: [],
    ref: '《任天堂明星大乱斗》《双人成行》'
  }
];

if (typeof module !== 'undefined') module.exports = window.GIG.data.level;
