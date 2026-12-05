// 玩家构成（players）：15 条
// 本轴只回答「几个人一起玩，怎么在一起」，取值是联机形态，不是人数标签。
// 单人、同屏、合作、对战、非对称、异步、轮换、旁观与共管各占一条。
// 标记只写社交形态：solo、local、online、competitive、async。
if (typeof window === 'undefined') { global.window = {}; }

window.GIG = window.GIG || {};
window.GIG.data = window.GIG.data || {};
window.GIG.data.players = [
  {
    name: '单人独自通关',
    plain: '一个人从头玩到尾，没有队友也没有对手，进度与失败都由自己承担',
    desc: '把全部信息收进一个视角，允许随时暂停，难度曲线按单人调，重来代价压到最小',
    pace: ['中', '慢'], tone: ['严肃', '悬疑', '轻松'], combat: ['战斗', '非战斗', '策略'], space: ['平面2D', '立体3D'], scale: ['微观个体'],
    tags: ['solo'],
    requires: [], bans: []
  },
  {
    name: '单人刷分挑战',
    plain: '一个人反复挑战同一段内容，用更少的失误换更高的分数',
    desc: '把单局成绩拆成可对比的分项，重试成本压到一次点击，榜单只列个人最好成绩',
    pace: ['快', '中'], tone: ['热血', '严肃'], combat: ['战斗', '策略'], space: ['平面2D', '网格'], scale: ['微观个体'],
    tags: ['solo'],
    requires: [], bans: []
  },
  {
    name: '双人同屏对打',
    plain: '两个人各管半边屏幕，用同一台设备当场分出胜负',
    desc: '把场地做成左右对称，双方看到的信息等量，三十秒内要能出现明显的优劣倾斜',
    pace: ['快'], tone: ['热血', '荒诞'], combat: ['战斗'], space: ['平面2D', '网格'], scale: ['微观个体'],
    tags: ['local', 'competitive'],
    requires: [], bans: []
  },
  {
    name: '同屏双人协作',
    plain: '两名玩家共用一台设备，各自掌握一半能力才能把路走通',
    desc: '把能力拆给两个位置，机关要求两边同时到位，一方失误另一方必须当场补救',
    pace: ['中', '快'], tone: ['轻松', '温暖', '悬疑'], combat: ['非战斗', '战斗'], space: ['平面2D', '立体3D'], scale: ['微观个体'],
    tags: ['local'],
    requires: [], bans: []
  },
  {
    name: '四人同屏乱斗',
    plain: '四个人各拿一个输入设备，在同一张地图里互相攻击与争抢',
    desc: '把地图压到一屏之内，出生点保持等距，被击倒后短暂离场再回到同一战局',
    pace: ['快'], tone: ['荒诞', '轻松', '热血'], combat: ['战斗'], space: ['平面2D', '立体3D'], scale: ['微观个体'],
    tags: ['local', 'competitive'],
    requires: [], bans: []
  },
  {
    name: '本地轮换交手',
    plain: '一台设备一人一局，轮流操作，其余人看着屏幕等下一次机会',
    desc: '把单局压到三分钟内，交接时不打断节奏，等待期间给出下一局的预判信息',
    pace: ['快', '中'], tone: ['轻松', '荒诞'], combat: ['战斗', '非战斗'], space: ['平面2D', '界面'], scale: ['微观个体'],
    tags: ['local', 'competitive'],
    requires: [], bans: []
  },
  {
    name: '在线合作闯关',
    plain: '几名玩家各自在家连进同一局，分工完成后共同拿奖励',
    desc: '把任务拆成互不重叠的岗位，网络延迟差异要能被吸收，掉线后由队友接管进度',
    pace: ['中', '快'], tone: ['热血', '严肃'], combat: ['战斗', '策略'], space: ['平面2D', '立体3D'], scale: ['小队'],
    tags: ['online'],
    requires: [], bans: []
  },
  {
    name: '在线排位对战',
    plain: '两队玩家匹配进同一局，按胜负改动排名分数与段位',
    desc: '把双方资源与视野对齐，开局十秒内给出队友位置，中途退出要有明确的代价',
    pace: ['快', '中'], tone: ['热血', '严肃'], combat: ['战斗', '策略'], space: ['平面2D', '立体3D'], scale: ['小队'],
    tags: ['online', 'competitive'],
    requires: [], bans: []
  },
  {
    name: '非对称追逃',
    plain: '双方人数与能力不对等，一方追杀，另一方躲避并完成任务',
    desc: '把强弱差距写成不同目标，弱方靠环境与时限取胜，强方动作慢但压迫感要足',
    pace: ['快', '中'], tone: ['黑暗', '悬疑', '压抑'], combat: ['潜行', '战斗'], space: ['立体3D', '平面2D'], scale: ['微观个体', '小队'],
    tags: ['online', 'competitive'],
    requires: [], bans: []
  },
  {
    name: '大型在线混战',
    plain: '几十名玩家同时在一片区域里交战，随时有人加入与退出',
    desc: '把地图切成若干战场，局部胜负不影响全局，加入与退出不打断他人的进度',
    pace: ['快'], tone: ['热血', '荒诞'], combat: ['战斗'], space: ['立体3D'], scale: ['小队'],
    tags: ['online', 'competitive'],
    requires: [], bans: []
  },
  {
    name: '异步排行榜',
    plain: '玩家不在同一时间上线，各自上传成绩，隔天回来比较名次',
    desc: '把对手变成一串记录，关卡要经得起反复刷，差距写在可见的单局分项上',
    pace: ['中'], tone: ['热血', '轻松'], combat: ['策略', '非战斗', '战斗'], space: ['界面', '平面2D'], scale: ['微观个体'],
    tags: ['async'],
    requires: [], bans: []
  },
  {
    name: '异步留言协作',
    plain: '玩家先后经过同一场景，用留言与遗留物影响后面到达的人',
    desc: '把协作放到时间轴上，前人的痕迹成为后人的资源，留言要限长度与落点',
    pace: ['慢', '中'], tone: ['温暖', '悬疑'], combat: ['非战斗'], space: ['平面2D', '立体3D', '界面'], scale: ['微观个体'],
    tags: ['online', 'async'],
    requires: [], bans: []
  },
  {
    name: '单人幽灵竞速',
    plain: '一个人跑，赛道上出现别人的录像影子，随时能比出快慢',
    desc: '把对比做成可见的残影，重跑不等待对手，分段计时决定影子何时出现',
    pace: ['快'], tone: ['热血', '严肃'], combat: ['非战斗'], space: ['平面2D', '立体3D'], scale: ['微观个体'],
    tags: ['async'],
    requires: [], bans: []
  },
  {
    name: '旁观者插手',
    plain: '一人主玩，旁边的人另用一块屏幕投递干扰与帮助',
    desc: '把主导权留给主玩者，旁观者的输入只改环境，投放数量与频率都要设上限',
    pace: ['快', '中'], tone: ['荒诞', '轻松'], combat: ['非战斗', '策略'], space: ['平面2D', '界面'], scale: ['微观个体'],
    tags: ['local'],
    requires: [], bans: []
  },
  {
    name: '团队共管存档',
    plain: '一支小队共用一份进度，谁上线谁推进，资源与建造都记在同一处',
    desc: '把长期进度做成共享账本，成员各管一块，互相覆盖的改动要留痕并可回退',
    pace: ['慢', '中'], tone: ['轻松', '严肃'], combat: ['非战斗', '策略'], space: ['界面', '网格', '平面2D'], scale: ['宏观建造', '小队'],
    tags: ['online', 'async'],
    requires: [], bans: []
  }
];

if (typeof module !== 'undefined') module.exports = window.GIG.data.players;
