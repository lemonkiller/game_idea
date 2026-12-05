// 输入方式（input）：12 条
// 旧版 platform 6 条里的操作映射迁到这里：键鼠映射、双摇杆、纯鼠标点击、单指触控、跨端双套映射。
// 本轴只回答「手怎么操作」，设备与场合交给 platform 轴。
// 标记只写由输入决定的操作强度；专用外设（方向盘、光枪、打击面板）用 bans 排斥 dev_mobile，其余留空。
if (typeof window === 'undefined') { global.window = {}; }

window.GIG = window.GIG || {};
window.GIG.data = window.GIG.data || {};
window.GIG.data.input = [
  {
    name: '键鼠精准瞄准',
    plain: '鼠标指针控制准心与点选，键盘负责移动与切换，两套动作分工明确',
    desc: '把精度交给指针，判定可以做到像素级，界面信息能密集排布，常驻快捷键压到八个以内',
    pace: ['快', '中'], tone: ['严肃', '热血', '悬疑'], combat: ['战斗', '策略', '潜行'], space: ['平面2D', '立体3D'], scale: ['微观个体', '小队'],
    tags: [],
    requires: [], bans: []
  },
  {
    name: '双摇杆操控',
    plain: '两个摇杆分管角色位移与镜头朝向，动作和视线各归一边',
    desc: '把移动与瞄准拆成两套输入，转身速度与瞄准辅助要单独调，界面上留出摇杆遮挡区',
    pace: ['快'], tone: ['热血', '荒诞', '严肃'], combat: ['战斗', '潜行'], space: ['平面2D', '立体3D'], scale: ['微观个体'],
    tags: ['fast'],
    requires: [], bans: []
  },
  {
    name: '单指触控',
    plain: '一根手指完成点击、拖拽与滑动，屏幕上不出现虚拟摇杆',
    desc: '把交互压到点与拖两种手势，可点区域放大到十毫米以上，长按承担次要功能',
    pace: ['慢', '中'], tone: ['轻松', '温暖', '悬疑'], combat: ['非战斗', '策略'], space: ['界面', '平面2D', '网格'], scale: ['微观个体', '宏观建造'],
    tags: [],
    requires: [], bans: ['dev_console']  },
  {
    name: '双指手势',
    plain: '两根手指做缩放、旋转与同时按住，配合单指的点选一起用',
    desc: '把视角与缩放交给双指，手势要在同一帧内识别，含义冲突的手势只保留一个',
    pace: ['中'], tone: ['轻松', '严肃', '荒诞'], combat: ['非战斗', '策略'], space: ['界面', '网格', '平面2D'], scale: ['微观个体', '宏观建造'],
    tags: [],
    requires: [], bans: ['dev_console']  },
  {
    name: '单一按键',
    plain: '全部操作压在一个按键上，除了按下与松开没有别的输入可用',
    desc: '把玩法压成时机判断，一次误按就要付出代价，节奏与间隔成为主要难度来源',
    pace: ['中', '快'], tone: ['荒诞', '轻松', '压抑'], combat: ['非战斗', '策略'], space: ['平面2D', '界面'], scale: ['微观个体'],
    tags: ['tactical'],
    requires: [], bans: []
  },
  {
    name: '技能栏热键',
    plain: '一排数字键与功能键对应固定能力，玩家靠记忆与手指位置快速调用',
    desc: '把能力数量限制在十个以内，键位与图标位置一一对应，冷却显示贴在对应格上',
    pace: ['快', '中'], tone: ['热血', '严肃'], combat: ['战斗', '策略'], space: ['平面2D', '立体3D', '网格'], scale: ['微观个体', '小队'],
    tags: ['tactical'],
    requires: [], bans: []
  },
  {
    name: '体感挥动',
    plain: '玩家挥动手臂带动游戏里的武器与工具，动作幅度决定力度与方向',
    desc: '把动作幅度换算成力度与角度，留出误差容忍区间，站姿与所需空间要提前说明',
    pace: ['快', '中'], tone: ['热血', '荒诞', '轻松'], combat: ['战斗', '非战斗'], space: ['立体3D', '平面2D'], scale: ['微观个体'],
    tags: ['fast'],
    requires: [], bans: []
  },
  {
    name: '触屏虚拟摇杆',
    plain: '屏幕角落画出的摇杆区，手指按住后拖动来控制角色方向',
    desc: '把摇杆固定在拇指自然落点，允许区域内任意起手，脱手后方向要能自动回正',
    pace: ['快', '中'], tone: ['热血', '轻松', '荒诞'], combat: ['战斗', '非战斗'], space: ['平面2D', '立体3D'], scale: ['微观个体'],
    tags: [],
    requires: [], bans: ['dev_console']  },
  {
    name: '语音指令',
    plain: '玩家把指令说出口，声音本身成为输入，识别结果直接驱动角色',
    desc: '把指令词控制在十个以内，识别失败要有可视回退，嘈杂环境下仍然能玩下去',
    pace: ['慢', '中'], tone: ['荒诞', '轻松', '悬疑'], combat: ['非战斗', '策略'], space: ['平面2D', '界面', '网格'], scale: ['微观个体'],
    tags: [],
    requires: [], bans: []
  },
  {
    name: '光枪指向射击',
    plain: '玩家用形似枪械的装置指向屏幕，对准哪里就打到哪里',
    desc: '把命中判定交给指向位置，准心与后坐要立刻反馈，打出屏幕范围的射击要能识别',
    pace: ['快'], tone: ['热血', '荒诞', '严肃'], combat: ['战斗'], space: ['平面2D', '立体3D'], scale: ['微观个体'],
    tags: [],
    requires: [], bans: ['dev_mobile']
  },
  {
    name: '方向盘与踏板',
    plain: '方向盘控制转向角度，油门与刹车踏板控制速度，输入是连续量',
    desc: '把转向做成连续量而非开关，踏板行程影响加速曲线，力反馈要对应路面与轮胎',
    pace: ['快', '中'], tone: ['热血', '严肃', '轻松'], combat: ['非战斗', '战斗'], space: ['立体3D', '平面2D'], scale: ['微观个体'],
    tags: [],
    requires: [], bans: ['dev_mobile']
  },
  {
    name: '音乐打击面板',
    plain: '玩家跟着节拍按下实体面板上的按键或敲击鼓面，输入与声音同步',
    desc: '把判定窗口对准音频波形，音符排布与按键位置对应，允许玩家自行校准延迟',
    pace: ['快'], tone: ['热血', '轻松', '荒诞'], combat: ['非战斗'], space: ['平面2D', '界面'], scale: ['微观个体'],
    tags: [],
    requires: [], bans: ['dev_mobile']
  }
];

if (typeof module !== 'undefined') module.exports = window.GIG.data.input;
