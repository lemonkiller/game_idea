// 时间结构（time）：5 条，作品级属性，一条轴只回答时间怎么推进
// 本轴由标记族升成独立轴，原 time 族的五个标记已删除，本文件词条不带任何标记。
if (typeof window === 'undefined') { global.window = {}; }

window.GIG = window.GIG || {};
window.GIG.data = window.GIG.data || {};
window.GIG.data.time = [
  {
    name: '实时连续推进',
    plain: '时间一刻不停地走，双方随时都能行动，判定跟着真实帧走',
    desc: '判定按真实帧结算，没有等待条也没有回合交接，操作手速与预判直接决定成败，画面与输入不能有停顿',
    pace: ['快'], tone: ['严肃', '热血'], combat: ['战斗'], space: ['平面2D', '立体3D'], scale: ['微观个体', '小队'],
    tags: [],
    requires: [], bans: []
  },
  {
    name: '轮流回合',
    plain: '一方动完才轮到另一方，两个回合之间整个世界完全静止',
    desc: '回合内可完成移动、行动与结算，回合外世界静止不动，界面要给出清晰的回合提示与行动点数',
    pace: ['慢', '中'], tone: ['严肃', '热血'], combat: ['策略'], space: ['网格'], scale: ['微观个体', '小队'],
    tags: [],
    requires: [], bans: []
  },
  {
    name: '半即时等待条',
    plain: '出手之间要等一条行动槽填满，等待条走动时世界照常运转',
    desc: '行动由行动条或冷却触发，条未满只能走位与观察，条填充速度成为核心数值，需要可读的进度反馈',
    pace: ['中', '快'], tone: ['热血'], combat: ['战斗'], space: ['平面2D', '立体3D'], scale: ['小队'],
    tags: [],
    requires: [], bans: []
  },
  {
    name: '同步同时出手',
    plain: '双方在同一时刻提交动作，提交完再一起结算，谁也不知道对方选了什么',
    desc: '同一帧内双方各自提交动作再统一结算，界面不能提前暴露对手输入，需要把猜心与结算做成分步反馈',
    pace: ['中', '慢'], tone: ['悬疑', '热血'], combat: ['策略', '战斗'], space: ['网格', '平面2D'], scale: ['微观个体', '小队'],
    tags: [],
    requires: [], bans: []
  },
  {
    name: '实时可暂停',
    plain: '时间一直在走，玩家可以随时按下暂停，在暂停里下达全部指令',
    desc: '暂停时世界冻结但仍可下达指令与查看信息，恢复后按真实时间推进，需要明确暂停与恢复的操作反馈',
    pace: ['慢', '中'], tone: ['严肃'], combat: ['策略', '战斗'], space: ['平面2D', '立体3D'], scale: ['小队', '微观个体'],
    tags: [],
    requires: [], bans: []
  }
];

if (typeof module !== 'undefined') module.exports = window.GIG.data.time;
