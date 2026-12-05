// 空间形态（spaceform）：6 条，画面用什么空间形式呈现，与镜头视角分开回答
// 本轴由标记族升成独立轴，原 space 族的七个标记已删除，本文件词条不带任何标记。
if (typeof window === 'undefined') { global.window = {}; }

window.GIG = window.GIG || {};
window.GIG.data = window.GIG.data || {};
window.GIG.data.spaceform = [
  {
    name: '俯视全景',
    plain: '从正上方看下去，整张地图摊在平面上，位置与路线一目了然',
    desc: '镜头垂直向下，所有单位在同一平面展开，视野要给足整场范围，靠方位与遮挡传达信息',
    pace: ['中', '快'], tone: ['热血', '轻松'], combat: ['策略', '战斗'], space: ['平面2D'], scale: ['小队'],
    tags: [],
    requires: [], bans: []
  },
  {
    name: '横版侧视',
    plain: '从侧面看过去，角色沿横向推进，纵向只剩一段有限的高度',
    desc: '镜头沿横向平移，纵向给出一段跳跃高度，地形起伏与落点判定是核心，左右方向要始终清晰',
    pace: ['快'], tone: ['热血', '轻松'], combat: ['战斗', '非战斗'], space: ['平面2D'], scale: ['微观个体'],
    tags: [],
    requires: [], bans: []
  },
  {
    name: '等距斜视',
    plain: '斜四十五度看下去，立体空间压成斜格，距离按格或按比例折算',
    desc: '固定斜四十五度投影，地面用斜格表达，遮挡与高度靠偏移表现，移动距离按格数或比例换算',
    pace: ['慢', '中'], tone: ['轻松', '温暖'], combat: ['策略'], space: ['立体3D', '网格'], scale: ['小队', '宏观建造'],
    tags: [],
    requires: [], bans: []
  },
  {
    name: '第一人称视线',
    plain: '玩家从角色眼睛往外看，屏幕就是他能看到的全部范围',
    desc: '画面即角色视野，看不到自身，转向与视线决定信息获取，界面要给准星、方向与状态的即时提示',
    pace: ['快'], tone: ['压抑', '悬疑'], combat: ['战斗', '潜行'], space: ['立体3D'], scale: ['微观个体'],
    tags: [],
    requires: [], bans: []
  },
  {
    name: '第三人称跟随',
    plain: '镜头挂在角色身后或侧后方，玩家能同时看到角色和前方空间',
    desc: '镜头跟随角色，角色本体始终可见，镜头距离与遮挡处理要避免挡住视线，转向需要平滑过渡',
    pace: ['中', '快'], tone: ['热血', '温暖'], combat: ['战斗', '非战斗'], space: ['立体3D'], scale: ['微观个体', '小队'],
    tags: [],
    requires: [], bans: []
  },
  {
    name: '抽象界面',
    plain: '画面里没有实体空间，全部由面板、列表与图表拼成',
    desc: '不画场景，用面板、列表与图表承载信息，布局层级与数字可读性是重点，动效只服务于状态变化',
    pace: ['慢'], tone: ['严肃', '轻松'], combat: ['非战斗', '策略'], space: ['界面', '文字'], scale: ['宏观建造', '小队'],
    tags: [],
    requires: [], bans: []
  }
];

if (typeof module !== 'undefined') module.exports = window.GIG.data.spaceform;
