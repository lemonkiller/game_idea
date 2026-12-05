// 体量（scope）：8 条
// 旧版 scope 5 条的名称里写着关卡数量、单局时长与通关时长，本轴把这些拆到四个扩展字段：
// levelCount、session、total、cap。desc 只说这些数字在设计上带来什么取舍。
// 标记写生产规模：micro、small、medium、large，每条一个。
if (typeof window === 'undefined') { global.window = {}; }

window.GIG = window.GIG || {};
window.GIG.data = window.GIG.data || {};
window.GIG.data.scope = [
  {
    name: '一人三天小样',
    plain: '一个人三天做出能连玩十次的单关，只验证一条规则是否成立',
    desc: '把范围锁在一关一段循环，删掉存档与菜单，先用占位图形跑通判定与反馈',
    levelCount: '单关，含三个难度档',
    session: '单局一到三分钟',
    total: '十分钟内看完全部内容',
    cap: '单层能力，没有成长',
    pace: ['快', '中'], tone: ['荒诞', '轻松', '热血'], combat: ['非战斗', '战斗'], space: ['平面2D', '界面'], scale: ['微观个体'],
    tags: ['micro'],
    requires: [], bans: []
  },
  {
    name: '一人一周原型',
    plain: '一个人用一周做出能玩通一遍的小样，验证一条核心规则站不站得住',
    desc: '把内容压到三关，只留一条核心循环，美术用现成素材，先验证手感再谈扩展',
    levelCount: '三关，其中一关教学',
    session: '单局五到十分钟',
    total: '通关约四十分钟',
    cap: '解锁两项基础能力',
    pace: ['中', '快'], tone: ['轻松', '悬疑', '荒诞'], combat: ['战斗', '非战斗', '策略'], space: ['平面2D', '网格', '界面'], scale: ['微观个体'],
    tags: ['micro'],
    requires: [], bans: []
  },
  {
    name: '一人一月短篇',
    plain: '一个人用一个月做完一段两小时能通关的完整短篇',
    desc: '把章节定在四到六段，每段只上一个新机制，剧情用静态图与文字承载，收尾给明确结局',
    levelCount: '四到六段章节',
    session: '单局十到十五分钟',
    total: '通关两到三小时',
    cap: '三阶技能与全收集评级',
    pace: ['中', '慢'], tone: ['严肃', '悬疑', '温暖'], combat: ['非战斗', '战斗', '策略'], space: ['平面2D', '界面', '网格'], scale: ['微观个体'],
    tags: ['small'],
    requires: [], bans: []
  },
  {
    name: '无限重玩小体量',
    plain: '内容不多但每局重排，玩家反复挑战同一套规则与同一批模块',
    desc: '把关卡做成随机拼接的模块，单局内要能成型一套流派，靠难度阶梯拉长游玩时长',
    levelCount: '四大章节，每章随机十到十五个模块',
    session: '单局二十到四十分钟',
    total: '单次游玩三十小时以上',
    cap: '二十阶难度与图鉴收集',
    pace: ['快', '中'], tone: ['热血', '严肃', '荒诞'], combat: ['战斗', '策略'], space: ['平面2D', '网格', '立体3D'], scale: ['微观个体', '小队'],
    tags: ['small'],
    requires: [], bans: []
  },
  {
    name: '小队半年主线',
    plain: '三到五人的小队花半年做一条十小时左右的主线流程',
    desc: '把关卡数量定在十二到十六关，机制分批上线，剧情做过场与对白，另外留两条支线',
    levelCount: '十二到十六关',
    session: '单局二十到三十分钟',
    total: '通关十到十五小时',
    cap: '五阶能力与两条结局',
    pace: ['中', '快'], tone: ['热血', '严肃', '悬疑'], combat: ['战斗', '策略', '潜行'], space: ['平面2D', '立体3D', '网格'], scale: ['微观个体', '小队'],
    tags: ['medium'],
    requires: [], bans: []
  },
  {
    name: '中体量箱庭探索',
    plain: '六块相互连通的区域拼成一张立体地图，来回穿行寻找捷径',
    desc: '把区域做成首尾相接的闭环，能力解锁决定通行权限，回访时给出新路线与新的敌人',
    levelCount: '六块连通区域',
    session: '单次二十到三十分钟',
    total: '通关十到十五小时',
    cap: '五阶能力进化与地图全开',
    pace: ['中', '慢'], tone: ['悬疑', '严肃', '黑暗'], combat: ['战斗', '潜行', '非战斗'], space: ['平面2D', '立体3D'], scale: ['微观个体'],
    tags: ['medium'],
    requires: [], bans: []
  },
  {
    name: '章节连载中篇',
    plain: '内容按季度分批放出，每批给一段完整故事与一套新规则',
    desc: '把每批内容做成独立可玩的一章，章间留一处未解线索，规则迭代不推翻旧存档',
    levelCount: '每季一到两章，首年共六章',
    session: '单局十五到二十五分钟',
    total: '单章三到四小时，全年二十小时以上',
    cap: '每章新增一阶能力，累计八阶',
    pace: ['中'], tone: ['悬疑', '温暖', '热血'], combat: ['非战斗', '战斗', '策略'], space: ['平面2D', '界面', '立体3D'], scale: ['微观个体', '小队'],
    tags: ['medium'],
    requires: [], bans: []
  },
  {
    name: '团队一年以上长线',
    plain: '十人以上的团队做一年以上，内容量与系统数量都按长期运营准备',
    desc: '把世界切成数个可扩展区域，系统预留更新接口，配音与动画按长线排产',
    levelCount: '四到六个大型区域，合计三十关以上',
    session: '单局三十到六十分钟',
    total: '通关三十到六十小时',
    cap: '十阶成长与多周目传承',
    pace: ['快', '中', '慢'], tone: ['热血', '严肃', '黑暗', '荒诞'], combat: ['战斗', '策略', '潜行', '非战斗'], space: ['平面2D', '立体3D', '网格', '界面'], scale: ['微观个体', '小队', '宏观建造'],
    tags: ['large'],
    requires: [], bans: []
  }
];

if (typeof module !== 'undefined') module.exports = window.GIG.data.scope;
