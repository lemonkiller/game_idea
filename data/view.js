// 镜头（view）：20 条
// 本轴只回答「镜头怎么放、怎么动」，不回答空间形态；空间形态归 spaceform 轴。
// 名称与文字里不写空间形态词，也不写空间形态的同义改写。字段与取值见 docs/schema.md。
if (typeof window === 'undefined') { global.window = {}; }

window.GIG = window.GIG || {};
window.GIG.data = window.GIG.data || {};
window.GIG.data.view = [
  {
    name: '单屏固定机位',
    plain: '整场博弈压在一屏之内，画面从开局到结束不移动也不切换',
    desc: '把全部元素框进同一画幅，用密度与刷新节奏承担难度，画面边界即行为边界',
    pace: ['快', '中'], tone: ['荒诞', '严肃', '轻松'], combat: ['战斗', '非战斗'], space: ['平面2D'], scale: ['微观个体'],
    tags: ['twitch'],
    requires: [], bans: []
  },
  {
    name: '跟随角色平移',
    plain: '画面始终把角色框在中心附近，角色移动画面跟着走',
    desc: '让画面边界随角色推进而移动，靠前瞻偏移与回位缓冲决定前方信息的可见量',
    pace: ['快', '中'], tone: ['严肃', '轻松', '黑暗'], combat: ['战斗', '非战斗', '潜行'], space: ['平面2D'], scale: ['微观个体'],
    tags: ['fast'],
    requires: [], bans: []
  },
  {
    name: '自由环绕运镜',
    plain: '玩家可把画面绕角色转到任意方向，自己决定看哪一面',
    desc: '镜头绕角色做球面运动，处理地面遮挡与朝向连续性，避免突然翻面造成方向迷失',
    pace: ['快', '中'], tone: ['轻松', '热血', '荒诞'], combat: ['战斗', '非战斗'], space: ['立体3D'], scale: ['微观个体'],
    tags: ['fast', 'tactical'],
    requires: [], bans: []
  },
  {
    name: '多机位切镜',
    plain: '每个区域配一台固定机位，进入时画面直接切到预设角度',
    desc: '用固定机位控制构图与藏匿信息，让切镜落点成为节奏，画面外的区域留给想象',
    pace: ['慢', '中'], tone: ['黑暗', '悬疑'], combat: ['战斗', '非战斗', '潜行'], space: ['立体3D', '平面2D'], scale: ['微观个体'],
    tags: ['tactical'],
    requires: [], bans: []
  },
  {
    name: '左右分屏对照',
    plain: '屏幕分成两半各看一处，一次操作同时改动两侧状态',
    desc: '把两个区域的同一坐标对齐显示，让玩家用一次动作推断两侧状态的对应与差异',
    pace: ['中', '慢'], tone: ['悬疑', '严肃'], combat: ['非战斗', '潜行'], space: ['平面2D', '网格'], scale: ['微观个体'],
    tags: ['tactical'],
    requires: [], bans: []
  },
  {
    name: '目标锁定镜头',
    plain: '画面持续跟着被选中的敌人或物件转，玩家的移动退到画面边缘',
    desc: '锁定后自动调整朝向保持目标在框内，切换目标时给出平滑过渡而不是硬切',
    pace: ['快', '中'], tone: ['热血', '严肃'], combat: ['战斗', '策略'], space: ['立体3D'], scale: ['微观个体'],
    tags: ['fast', 'tactical'],
    requires: [], bans: []
  },
  {
    name: '可摇移观察',
    plain: '玩家能手动把画面摇向四周，看清框外的地形与动向',
    desc: '允许镜头在角色周围做有限度平移，摇到边界时给出阻尼，避免把未知信息一次看全',
    pace: ['中', '慢'], tone: ['悬疑', '严肃'], combat: ['战斗', '潜行', '策略'], space: ['立体3D', '平面2D'], scale: ['微观个体'],
    tags: ['tactical'],
    requires: [], bans: []
  },
  {
    name: '越肩跟随',
    plain: '画面贴在角色肩侧，一半给动作，一半露出前方环境',
    desc: '让角色略偏画面一侧以留出瞄准区，贴墙时收缩镜头并让遮挡物透明，避免穿墙',
    pace: ['快', '中'], tone: ['严肃', '黑暗'], combat: ['战斗', '潜行'], space: ['立体3D'], scale: ['微观个体'],
    tags: ['fast'],
    requires: [], bans: []
  },
  {
    name: '可调镜头高度',
    plain: '用高低差换信息，抬高看远方，压低看脚下与遮挡缝隙',
    desc: '高度变化改变遮挡关系与可读信息量，需让地平线与网格在不同高度都保持清晰',
    pace: ['中', '慢'], tone: ['严肃', '悬疑'], combat: ['策略', '潜行'], space: ['立体3D', '网格'], scale: ['小队'],
    tags: ['tactical'],
    requires: [], bans: []
  },
  {
    name: '镜头兼作界面',
    plain: '瞄准框、读条与提示都长在画面上，操作反馈直接叠在取景结果里',
    desc: '把反馈做成画面上的叠加层，用缩放与抖动替代弹窗，减少画面之外的信息',
    pace: ['快', '中'], tone: ['荒诞', '热血'], combat: ['战斗', '策略'], space: ['界面'], scale: ['微观个体'],
    tags: ['fast', 'tactical'],
    requires: [], bans: []
  },
  {
    name: '状态推拉镜头',
    plain: '角色受伤、冲刺或进入战斗时，画面自动推近或拉远',
    desc: '用焦距变化传递强度，推近压出紧张，拉远交代规模，幅度必须可关闭以免晕动',
    pace: ['快'], tone: ['黑暗', '压抑'], combat: ['战斗'], space: ['立体3D'], scale: ['微观个体'],
    tags: ['twitch'],
    requires: [], bans: []
  },
  {
    name: '固定不跟随',
    plain: '角色走出取景范围便从画面消失，只能靠声音与远处提示判断位置',
    desc: '让画面边界成为真实风险，用声音、雷达与同伴提示补足看不见的部分，需谨慎设计',
    pace: ['中', '慢'], tone: ['压抑', '悬疑'], combat: ['潜行', '战斗'], space: ['立体3D'], scale: ['微观个体'],
    tags: ['tactical'],
    requires: [], bans: []
  },
  {
    name: '载具绑定镜头',
    plain: '画面固定在车船飞行器上，随其朝向与倾斜一起变化',
    desc: '把载具的姿态直接写进画面，转弯时让地平线倾斜，注意速度感与可读性的平衡',
    pace: ['快'], tone: ['热血', '轻松'], combat: ['战斗', '非战斗'], space: ['立体3D'], scale: ['微观个体'],
    tags: ['fast'],
    requires: [], bans: []
  },
  {
    name: '视角层级切换',
    plain: '玩家可在几个固定取景距离之间跳换，用远近换信息密度',
    desc: '每一档给不同的可见范围与遮挡规则，切换时保持角色在画面中的位置连续可辨',
    pace: ['中', '慢'], tone: ['严肃', '悬疑'], combat: ['策略', '非战斗'], space: ['立体3D', '网格'], scale: ['小队', '宏观建造'],
    tags: ['tactical'],
    requires: [], bans: []
  },
  {
    name: '房间内限制镜头',
    plain: '画面被关在当前房间里，只有换房间时才整体跳到下一处',
    desc: '用房间边界约束镜头的移动范围，让门与墙成为画面切换的触发点，避免提前剧透',
    pace: ['慢', '中'], tone: ['悬疑', '压抑'], combat: ['潜行', '非战斗'], space: ['立体3D'], scale: ['微观个体'],
    tags: ['tactical'],
    requires: [], bans: []
  },
  {
    name: '自由飞行观察',
    plain: '画面脱离角色独立飞行，玩家可以自己去看地图的任何一角',
    desc: '允许镜头脱离角色做六向移动，用速度上限与回位键防止玩家迷路丢角色',
    pace: ['慢', '中'], tone: ['严肃', '轻松'], combat: ['非战斗', '策略'], space: ['立体3D', '网格'], scale: ['宏观建造'],
    tags: ['tactical'],
    requires: [], bans: []
  },
  {
    name: '镜头即光标',
    plain: '取景框落在哪，操作就发生在哪，画面里没有独立可控的身影',
    desc: '把取景框当成唯一的指向工具，框选、投放与瞄准都靠落点表达，需强化选中反馈',
    pace: ['中', '慢'], tone: ['荒诞', '严肃'], combat: ['策略', '非战斗'], space: ['界面'], scale: ['微观个体', '宏观建造'],
    tags: ['tactical'],
    requires: [], bans: []
  },
  {
    name: '剧情剪辑控制',
    plain: '关键节点由预设镜头接管画面，玩家暂时失去取景权',
    desc: '用推、摇、切与停留时长组织叙事节奏，接管结束要回到玩家原来的取景位置',
    pace: ['慢'], tone: ['悬疑', '温暖', '压抑'], combat: ['非战斗'], space: ['立体3D', '平面2D'], scale: ['微观个体'],
    tags: ['tactical'],
    requires: [], bans: []
  },
  {
    name: '分层缩放',
    plain: '玩家逐级拉近或推远画面，每一档露出不同的信息与单位',
    desc: '缩放层级对应不同观察尺度，近距离看单个单位运转，远距离看整体流向与排队',
    pace: ['慢', '中'], tone: ['严肃', '轻松'], combat: ['策略', '非战斗'], space: ['网格', '平面2D'], scale: ['宏观建造'],
    tags: ['tactical'],
    requires: [], bans: []
  },
  {
    name: '多观察窗',
    plain: '主画面之外再开几个小窗口，同时盯住几处要地',
    desc: '用小窗口分派注意力，窗口数量与刷新延迟成为判断成本，需要玩家可手动关掉',
    pace: ['慢', '中'], tone: ['悬疑', '黑暗'], combat: ['策略', '潜行', '非战斗'], space: ['界面', '立体3D'], scale: ['微观个体', '宏观建造'],
    tags: ['tactical'],
    requires: [], bans: []
  }
];

if (typeof module !== 'undefined') module.exports = window.GIG.data.view;
