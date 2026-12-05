// 空间形态（spaceform）：4 条，画面用什么空间形式呈现，与镜头视角分开回答
// 本轴由标记族升成独立轴，原 space 族的七个标记已删除，本文件词条不带任何标记。
if (typeof window === 'undefined') { global.window = {}; }

window.GIG = window.GIG || {};
window.GIG.data = window.GIG.data || {};
window.GIG.data.spaceform = [
  {
    name: '俯视全景',
    plain: '从正上方看下去，整张地图摊在平面上，位置与路线一目了然',
    desc: '镜头垂直向下，所有单位在同一平面展开，视野要给足整场范围，靠方位与遮挡传达信息',
    tags: []
  },
  {
    name: '横版侧视',
    plain: '从侧面看过去，角色沿横向推进，纵向只剩一段有限的高度',
    desc: '镜头沿横向平移，纵向给出一段跳跃高度，地形起伏与落点判定是核心，左右方向要始终清晰',
    tags: []
  },
  {
    name: '等距斜视',
    plain: '斜四十五度看下去，立体空间压成斜格，距离按格或按比例折算',
    desc: '固定斜四十五度投影，地面用斜格表达，遮挡与高度靠偏移表现，移动距离按格数或比例换算',
    tags: []
  },
  {
    name: '抽象界面',
    plain: '画面里没有实体空间，全部由面板、列表与图表拼成',
    desc: '不画场景，用面板、列表与图表承载信息，布局层级与数字可读性是重点，动效只服务于状态变化',
    tags: []
  }
];

if (typeof module !== 'undefined') module.exports = window.GIG.data.spaceform;
