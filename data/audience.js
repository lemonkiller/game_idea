// 目标受众（audience）：12 条
// 旧版 audienceGender 3 条与 audienceAge 5 条合并重写，一条同时说清年龄段与游玩场景。
// 本轴只回答「谁坐在屏幕前」：不写性别对立，写实际时段、设备与社交场景。
// 标记只写内容分级与社交形态。
if (typeof window === 'undefined') { global.window = {}; }

window.GIG = window.GIG || {};
window.GIG.data = window.GIG.data || {};
window.GIG.data.audience = [
  {
    name: '家庭同屏父母与儿童',
    plain: '父母与六到十二岁孩子同坐一台设备，轮流上手并一起讨论',
    desc: '把单局压到十分钟内，规则用图形讲清，允许随时接手与交还，失败只推进不惩罚',
    pace: ['中', '慢'], tone: ['轻松', '温暖'], combat: ['非战斗', '战斗'], space: ['平面2D', '界面'], scale: ['微观个体'],
    tags: ['family', 'local'],
    requires: [], bans: []
  },
  {
    name: '儿童独自放学后',
    plain: '七到十二岁儿童放学后独自玩二十分钟，家长在旁看着',
    desc: '把目标写成一句话能说清的短任务，操作只留两三个按键，进度用贴纸与大图形记录',
    pace: ['快', '中'], tone: ['轻松', '荒诞'], combat: ['非战斗'], space: ['平面2D', '界面'], scale: ['微观个体'],
    tags: ['family', 'solo'],
    requires: [], bans: []
  },
  {
    name: '青少年课间对战',
    plain: '十三到十七岁学生课间与同学联机打一局，十分钟内分出胜负',
    desc: '把单局压到十分钟，开局即能操作，胜负差距写在比分上，允许中途加入与退出',
    pace: ['快'], tone: ['热血', '轻松'], combat: ['战斗', '策略'], space: ['平面2D', '立体3D'], scale: ['微观个体', '小队'],
    tags: ['teen', 'competitive'],
    requires: [], bans: []
  },
  {
    name: '青少年周末通关',
    plain: '十三到十七岁玩家周末连续玩两小时，追剧情与解锁内容',
    desc: '把章节切成两小时一段，剧情与解锁交替给反馈，难点给提示但不代打，记录通关进度',
    pace: ['中', '快'], tone: ['严肃', '悬疑', '热血'], combat: ['战斗', '非战斗'], space: ['平面2D', '立体3D', '网格'], scale: ['微观个体', '小队'],
    tags: ['teen', 'solo'],
    requires: [], bans: []
  },
  {
    name: '青年深夜硬核',
    plain: '十八到二十九岁玩家在深夜用整块时间啃难度与系统',
    desc: '把系统深度与操作上限同时抬高，给出可复盘的失败信息，允许长时间连续投入',
    pace: ['快', '中'], tone: ['黑暗', '严肃'], combat: ['战斗', '策略', '潜行'], space: ['平面2D', '立体3D', '网格'], scale: ['微观个体'],
    tags: ['mature', 'solo'],
    requires: [], bans: []
  },
  {
    name: '青年开黑小队',
    plain: '十八到二十九岁玩家每晚与固定队友开黑，靠分工配合',
    desc: '把角色与职责拆开，让沟通本身产生收益，单局二十分钟内可完成一轮完整配合',
    pace: ['快', '中'], tone: ['热血', '荒诞', '轻松'], combat: ['战斗', '策略'], space: ['平面2D', '立体3D', '网格'], scale: ['小队', '微观个体'],
    tags: ['mature', 'online'],
    requires: [], bans: []
  },
  {
    name: '下班后两小时成年玩家',
    plain: '三十到四十五岁上班族下班后有两小时，只想推进明确进度',
    desc: '把每次游玩切成可随时暂停的段落，进度条与目标始终可见，减少需要重新熟悉的内容',
    pace: ['慢', '中'], tone: ['严肃', '轻松'], combat: ['策略', '非战斗', '战斗'], space: ['平面2D', '网格', '界面'], scale: ['微观个体', '宏观建造'],
    tags: ['mature'],
    requires: [], bans: []
  },
  {
    name: '通勤碎片时间玩家',
    plain: '三十到四十五岁上班族在地铁上玩十分钟一局，单手操作',
    desc: '把单局压到十分钟内，存档点密集，单手竖屏可完成全部操作，断网也能继续玩',
    pace: ['慢', '中'], tone: ['轻松', '悬疑'], combat: ['策略', '非战斗'], space: ['界面', '平面2D', '网格'], scale: ['微观个体'],
    tags: ['teen'],
    requires: [], bans: []
  },
  {
    name: '情侣同屏协作',
    plain: '成年情侣同坐一台设备，一人操作一人指挥并随时换手',
    desc: '把信息拆成两份，各自掌握一半线索，必须互相说明才能推进，操作难度保持在低位',
    pace: ['中', '慢'], tone: ['温暖', '轻松', '悬疑'], combat: ['非战斗', '策略', '战斗'], space: ['平面2D', '界面', '立体3D'], scale: ['微观个体'],
    tags: ['teen', 'local'],
    requires: [], bans: []
  },
  {
    name: '主播与直播间观众',
    plain: '十八到二十九岁主播直播游玩，观众在弹幕里出主意与投票',
    desc: '把关键选择交给观众投票，给主播留出解说空间，失败与翻车要能成为节目效果',
    pace: ['快', '中'], tone: ['荒诞', '热血', '轻松'], combat: ['战斗', '非战斗'], space: ['平面2D', '立体3D'], scale: ['微观个体', '小队'],
    tags: ['mature', 'online'],
    requires: [], bans: []
  },
  {
    name: '退休年长玩家',
    plain: '五十岁以上玩家每天固定时段慢节奏游玩，看重习惯与手感',
    desc: '把界面字号放大，操作数量控制到最少，节奏可暂停，重复内容给出跳过入口',
    pace: ['慢'], tone: ['轻松', '温暖'], combat: ['非战斗', '策略'], space: ['平面2D', '网格', '界面'], scale: ['微观个体', '宏观建造'],
    tags: ['family', 'solo'],
    requires: [], bans: []
  },
  {
    name: '全年龄家庭聚会',
    plain: '家庭聚会时多人轮流上手，规则要一眼看懂，输赢都不尴尬',
    desc: '把规则压到一屏能讲完，单局五分钟内出结果，支持随时换人与观战，失败不给惩罚',
    pace: ['快', '中'], tone: ['轻松', '荒诞'], combat: ['非战斗', '战斗', '策略'], space: ['平面2D', '界面', '网格'], scale: ['微观个体', '小队'],
    tags: ['family', 'local'],
    requires: [], bans: []
  }
];

if (typeof module !== 'undefined') module.exports = window.GIG.data.audience;
