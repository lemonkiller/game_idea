// 机制（mechanic）：203 条，分八组
// 字段与取值范围见 docs/schema.md。mechanic 回答「玩家反复做的那个具体动作」，不回答品类、循环与关卡形态。
if (typeof window === 'undefined') { global.window = {}; }

window.GIG = window.GIG || {};
window.GIG.data = window.GIG.data || {};
window.GIG.data.mechanic = [
  // 移动与操作 25
  {
    name: '二段跳跃',
    plain: '角色在半空中再起跳一次，跳跃距离延长一段',
    desc: '按下跳跃键在空中追加一次起跳，纵向速度重置，横向速度保留，落地后才可再触发',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '空中冲刺',
    plain: '角色腾空时向前冲一段，用来跨越缺口或拉开距离',
    desc: '空中按下冲刺键获得一次水平位移，位移期间免疫击退，落地前不能再次触发',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '钩索摆荡',
    plain: '向锚点抛出钩索，把角色拉过去并借摆动加速',
    desc: '玩家选择锚点后钩索牵引角色做弧线运动，松手时机决定落点与速度，空挥有硬直惩罚',
    group: 'movement', weight: 'core',
    tags: []
  },
  {
    name: '贴墙攀爬',
    plain: '角色抓住墙面凸起，沿垂直面上下移动，绕开地面路线',
    desc: '墙面标注可抓区域，攀爬时移动速度下降，跳跃可脱离墙面，抓取点被破坏会直接坠落',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '滑翔缓降',
    plain: '从高处起跳后展开滑翔，把下坠换成缓慢前移',
    desc: '空中展开滑翔翼后下落速度封顶，可小幅转向，撞上障碍即收起并转为自由落体',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '惯性滑行',
    plain: '角色靠惯性在地面滑行，转向与刹车都要提前预判',
    desc: '滑行中速度按帧衰减，加速靠坡度与助跑，刹车消耗滑行距离，撞墙会失去全部速度',
    group: 'movement', weight: 'core',
    tags: []
  },
  {
    name: '掩体侧身探头',
    plain: '角色贴着掩体横向移动，探出半个身子才能开火',
    desc: '贴住掩体后按方向键决定探出侧，探身期间受击面积变大，缩回可躲开直线火力',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '蹲行潜行',
    plain: '角色压低身体缓慢移动，缩短被守卫发现的距离',
    desc: '蹲下后移动速度减半，脚步声范围缩小，视野变窄，起身需要一段前摇',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '翻滚闪避',
    plain: '向指定方向翻滚一段距离，其间不受任何伤害',
    desc: '翻滚提供数帧无敌时间与位移，消耗体力，连续翻滚收益递减，结束后有起身硬直',
    group: 'movement', weight: 'core',
    tags: []
  },
  {
    name: '精确落点跳跃',
    plain: '跳跃距离固定，落点要提前算准，偏差一格即失败',
    desc: '起跳速度与重力写死，玩家只能靠起跳时机与方向修正落点，落地偏差超过一格即坠落',
    group: 'movement', weight: 'core',
    tags: []
  },
  {
    name: '传送门放置',
    plain: '在两面墙上各开一个洞，两个洞之间可以直接穿过去',
    desc: '玩家在可开洞表面放置一对入口与出口，动量在穿越时保留，墙面移动会改变出口位置',
    group: 'movement', weight: 'core',
    tags: []
  },
  {
    name: '短距瞬移',
    plain: '角色朝当前朝向瞬移一小段，越过薄墙与飞行物',
    desc: '瞬移有固定距离与冷却，落点被占时退回原地，位移过程不产生无敌时间',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '载具驾驶',
    plain: '玩家操控载具而不是角色，速度与转向由车辆决定',
    desc: '载具提供速度与耐久两套数值，油门与转向按物理模拟结算，翻车要重新上车',
    group: 'movement', weight: 'core',
    tags: []
  },
  {
    name: '走位绕背',
    plain: '移动到目标背后才打出伤害，正面攻击被减免',
    desc: '目标正面有减伤与反击判定，绕到背后命中触发加成，目标转身会重置方位',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '重力方向翻转',
    plain: '玩家按键改变重力朝向，天花板变成新的地面',
    desc: '重力翻转后角色向新的下方坠落，场景物件同时改变落向，翻转有冷却',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '抓取投掷',
    plain: '玩家抓起场景里的物件，瞄准方向扔出去砸人或压开关',
    desc: '抓取占用双手，投掷沿抛物线结算，物件落地有重量损伤，可用来触发机关',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '地面滑铲',
    plain: '角色贴地滑行一段距离，从低矮障碍下方穿过',
    desc: '滑铲降低碰撞高度并保留速度，结束时有起身延迟，撞上高障碍立即停下',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '弹跳板接力',
    plain: '场景里的弹跳装置把角色按固定方向弹射出去',
    desc: '弹跳板给出固定初速与方向，连续踩中多个弹跳板可以叠加高度，落点由玩家微调',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '潜水与氧气',
    plain: '角色进入水下后靠氧气条计时，耗尽开始掉血',
    desc: '水下移动速度降低，氧气随时间与深度消耗，上浮换气需要时间，水下视野范围收缩',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '攀爬消耗体力',
    plain: '攀爬要消耗体力，体力见底时角色会松手坠落',
    desc: '抓握时间由体力条限制，墙面休息点可恢复，负重与坡度改变消耗速度',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '自动寻路移动',
    plain: '玩家点选目的地，角色自己走过去，途中遇敌停下',
    desc: '寻路按地图连通性计算路径，遇障碍绕行，遇敌进入战斗，离线时按固定速度推演',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '蹬墙连跳',
    plain: '角色在两面对立墙面之间来回蹬跳，持续向上攀升',
    desc: '贴墙瞬间可再起跳一次，两次蹬墙之间需换另一面墙，高度衰减限制无限攀升',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '瞄准与散布控制',
    plain: '准星指哪打哪，移动、转向与开镜各自改变这一枪能打多准',
    desc: '命中交给准星判定，转向速度与开镜状态影响精度，移动中射击散布扩大，需要控制开火节奏',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '手动换弹节奏',
    plain: '打空弹匣后要手动换弹，换弹的时机决定生死',
    desc: '换弹分阶段，中途打断要重新开始，余弹未空时换弹保留一发，弹匣容量限制连续输出',
    group: 'movement', weight: 'support',
    tags: []
  },
  {
    name: '双摇杆移动射击',
    plain: '一个摇杆控制走位，另一个摇杆控制射击方向',
    desc: '移动与射击方向分离，角色可以边退边打，射击有射速与散布，走位空间就是生存资源',
    group: 'movement', weight: 'core',
    tags: []
  },

  // 战斗与伤害 30
  {
    name: '精准弹反',
    plain: '在敌人攻击命中前的数帧窗口里格挡，把伤害弹回去',
    desc: '按下格挡键后有几帧判定窗口，命中窗口内攻击则弹开并造成硬直，提前或延后都吃满伤害',
    group: 'combat', weight: 'core',
    tags: []
  },
  {
    name: '盾牌格挡',
    plain: '举盾挡住正面来袭的攻击，维持姿势消耗耐力',
    desc: '举盾降低移动速度，正面伤害按盾牌减伤结算，耐力耗尽则破防并进入长硬直',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '连击评分',
    plain: '连续命中不断链，断链则分数与伤害加成清零',
    desc: '每次命中刷新连击计时，连击数决定伤害倍率与结算评级，被击或超时清空',
    group: 'combat', weight: 'core',
    tags: []
  },
  {
    name: '蓄力重击',
    plain: '按住攻击键积攒力度，松手打出一次高伤攻击',
    desc: '蓄力分若干档，档位越高伤害与破防越强，蓄力期间无法移动，被打断则失去积累',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '部位破坏',
    plain: '打同一部位积攒破坏值，破掉之后敌人招式改变',
    desc: '每个部位单独累计破坏值，破坏后对应攻击失效并产生硬直，剩余部位会补上新的招式',
    group: 'combat', weight: 'core',
    tags: []
  },
  {
    name: '处决终结',
    plain: '敌人进入虚弱状态后，玩家可以贴上去一击结束',
    desc: '虚弱状态给出可处决窗口，处决期间无敌并回血，处决动作对站位有方向要求',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '弹幕闪避',
    plain: '屏幕被飞行物铺满，玩家只能在弹幕缝隙里穿行',
    desc: '弹幕按固定图案循环发射，判定位移小于视觉体积，擦弹可获得分数与技能能量',
    group: 'combat', weight: 'core',
    tags: []
  },
  {
    name: '仇恨牵引',
    plain: '敌人按仇恨值选择目标，玩家靠行为调整仇恨',
    desc: '伤害、治疗与嘲讽都会改变仇恨，仇恨超过阈值切换目标，减仇恨技能提供战术窗口',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '元素克制',
    plain: '每种敌人都对若干种属性弱，对另外若干种抗',
    desc: '属性表决定伤害倍率，弱点属性附带状态，抗性属性减伤，切换属性有装备与冷却成本',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '破防硬直',
    plain: '打满韧性条后敌人进入硬直，此时受到的伤害翻倍',
    desc: '韧性条按受击累计，受击间隔过长会回复，打满后敌人停止行动数秒并承受额外伤害',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '武器耐久',
    plain: '武器每次命中都掉耐久，耐久归零时武器断掉',
    desc: '不同武器耐久上限不同，修理需要材料与时间，耐久低的武器伤害与攻速同时下降',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '武器切换',
    plain: '玩家随身携带多把武器，按键立即换成另一把',
    desc: '武器各有攻击距离与节奏，切换有前摇，换武器可以取消后摇并接上新的连段',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '弱点狙击',
    plain: '瞄准敌人身上的小目标，一枪命中就能造成重创',
    desc: '弱点有独立碰撞体与命中判定，命中造成倍率伤害并打断动作，未命中则暴露位置',
    group: 'combat', weight: 'core',
    tags: []
  },
  {
    name: '弹道预判',
    plain: '子弹飞行需要时间，打移动目标要留出提前量',
    desc: '弹丸按速度与重力飞行，命中判定沿弹道结算，远距离需要抬高准星，风偏改变落点',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '掩体交火',
    plain: '双方隔着掩体对射，靠换位与火力压制向前推进',
    desc: '掩体提供减伤与遮挡，压制火力迫使对方缩回，换掩体需要冲刺窗口，掩体会被打掉',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '召唤物协同',
    plain: '玩家召出帮手，帮手自动攻击或者替玩家承伤',
    desc: '召唤物有独立血量与行动逻辑，玩家可指定目标与站位，召唤消耗资源并占用指令槽',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '持续伤害叠加',
    plain: '同一种伤害效果可以叠多层，层数越高掉血越快',
    desc: '每层按固定间隔结算伤害，层数有上限，叠加会刷新持续时间，解毒可一次清空',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '击退与位移',
    plain: '攻击把目标推出一段，玩家借此把敌人挤下平台',
    desc: '击退距离由攻击力度与目标重量决定，撞墙追加伤害，掉出场地直接判定出局',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '护甲穿透',
    plain: '护甲先吃伤害，带穿透的属性直接越过护甲打血',
    desc: '护甲值按固定比例减伤，穿透按点数削减护甲，护甲被打空后伤害全额结算',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '姿态切换',
    plain: '玩家在攻守两种姿态间切换，各自有不同招式',
    desc: '姿态决定可用招式表与移动速度，切换有前摇，姿态与武器类型相互限制',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '受击回复窗口',
    plain: '挨打后出现一段窗口，此时打回去能补回血量',
    desc: '受伤后短暂开启回复状态，此期间命中敌人回血，窗口结束后按未命中比例扣除',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '前摇读招',
    plain: '敌人的每次攻击都有准备动作，玩家据此应对',
    desc: '攻击前摇与命中判定分离，前摇动作给出方向与类型提示，玩家据此选择闪避或格挡',
    group: 'combat', weight: 'core',
    tags: []
  },
  {
    name: '阵型站位',
    plain: '队伍成员站在格子或位置上，位置决定攻防效果',
    desc: '前后排限制攻击距离与受击顺序，换位消耗行动，阵型被冲散后加成失效',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '单挑决斗',
    plain: '两位对手在封闭场地里一对一，直到一方倒地',
    desc: '场地封闭且无补给，血量与资源公开，出招不必等对面走完，拉开距离后站位重置',
    group: 'combat', weight: 'core',
    tags: []
  },
  {
    name: '群体围杀',
    plain: '多名敌人从不同方向逼近，玩家靠走位分开他们',
    desc: '敌人按包围圈分配站位，同时攻击的数量受限，玩家用位移拉散阵型逐个解决',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '后坐力压枪',
    plain: '连射时枪口持续上跳，玩家要向下拖准星抵消',
    desc: '每发子弹产生固定后坐力，连射累积偏移，停火后回落，配件改变后坐力曲线',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '陷阱布置',
    plain: '玩家提前在路线上放陷阱，等敌人自己踩上去',
    desc: '陷阱有布置时间与触发范围，数量受携带上限限制，敌人发现后会绕开',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '血量分段',
    plain: '敌人血量分成若干段，打空一段就换一套招式',
    desc: '每段血量对应一套招式与场地变化，阶段切换时敌人回满韧性，玩家可趁机补状态',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '友军伤害',
    plain: '玩家的攻击会伤到队友，火力覆盖要考虑位置',
    desc: '所有伤害判定不区分敌我，误伤累积会降低队伍士气，治疗与复活成本随之上升',
    group: 'combat', weight: 'support',
    tags: []
  },
  {
    name: '自动战斗',
    plain: '队伍按设定自己打，玩家只在关卡间调整配置',
    desc: '战斗按速度与技能优先级自动结算，玩家预设战术条件，可在关键节点临时接管改指令',
    group: 'combat', weight: 'core',
    tags: []
  },

  // 资源与经济 30
  {
    name: '采集点再生',
    plain: '地图上的资源点采完会在一段时间后重新长出',
    desc: '每个采集点有独立计时与储量，采空后进入冷却，冷却结束按比例恢复，采集要持续按住',
    group: 'economy', weight: 'core',
    tags: []
  },
  {
    name: '背包负重上限',
    plain: '角色能带的东西有重量上限，超重就走不动路',
    desc: '每件物品记重量，总重超过上限时移动速度下降，超过两倍无法行动，扩容要升级背包',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '掉落权重表',
    plain: '敌人和宝箱按预设权重掉物品，稀有物概率低',
    desc: '每类敌人配一张掉落表，每项带权重与数量区间，稀有度影响权重，重复掉落折算成代币',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '商店买卖价差',
    plain: '同一件货的买入价比卖出价高，来回倒卖会亏',
    desc: '商店按固定比例收购与出售，玩家卖得越多该商品收购价越低，补货周期决定价格回升',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '配方合成链',
    plain: '用几种材料按配方合成新物品，材料能再往下拆',
    desc: '配方记录输入输出与耗时，合成台等级决定可用配方，失败概率与材料品质挂钩',
    group: 'economy', weight: 'core',
    tags: []
  },
  {
    name: '加工流水线',
    plain: '原料沿传送带经过多道机器，一步步变成成品',
    desc: '每台机器有处理速度与缓冲容量，上游堆积会停机，产能由最慢一段决定，扩产要顾供电',
    group: 'economy', weight: 'core',
    tags: []
  },
  {
    name: '能源与电网平衡',
    plain: '所有机器共用一份电力，一旦超载就全线停摆',
    desc: '发电与耗电当场结算，缺口时按优先级降频，储能设备削峰，线路过载会烧断',
    group: 'economy', weight: 'core',
    tags: []
  },
  {
    name: '拍卖行挂单',
    plain: '玩家把货物挂到市场里，由别的玩家出价买走',
    desc: '挂单收手续费并占用摊位，价格由供需决定，撤单有冷却，成交后货款延迟到账',
    group: 'economy', weight: 'support',
    tags: ['online']
  },
  {
    name: '通胀与税收',
    plain: '服务器里的货币总量越印越多，物价随之上涨',
    desc: '货币投放来自任务与掉落，税收按成交额抽成回收，通胀指数影响商店定价与任务报酬',
    group: 'economy', weight: 'core',
    tags: []
  },
  {
    name: '赌注押注',
    plain: '玩家押上一笔钱赌结果，赢了翻倍，输了归零',
    desc: '押注额度有上下限，赔率由系统按概率设定，连续押注提高额度上限，输光后可以借债',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '贷款与债务',
    plain: '玩家向钱庄借钱周转，到期还不上就加收利息',
    desc: '借款按日计息，抵押物在违约时被没收，信用等级决定额度与利率，破产触发清算',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '每日体力限额',
    plain: '每天能做多少次操作由体力决定，用完要等回复',
    desc: '体力按固定速度恢复，单次操作消耗若干点，超出上限不再累积，购买体力有每日次数限制',
    group: 'economy', weight: 'core',
    tags: []
  },
  {
    name: '饥饿与补给消耗',
    plain: '角色会饿，饿了开始掉血，必须持续寻找食物',
    desc: '饥饿值随时间下降，低于阈值时体力恢复停止并掉血，食物有保鲜期，烹饪提高回复效率',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '建造预算与材料',
    plain: '造一处建筑要花指定材料，材料不够就造不了',
    desc: '建造消耗木材石料等基础资源，拆除返还一半材料，建造期间占用工人与地块',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '工人排班',
    plain: '把工人分到不同岗位，岗位数量决定产出效率',
    desc: '每个工人有体力与技能，排班表决定在岗人数，连续工作降低效率，休息区容量限制轮换',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '民心与税率',
    plain: '税率调高时收入变多，居民不满就会上街闹事',
    desc: '民心按税率、物价与治安计算，民心低于阈值触发罢工与破坏，安抚要花钱与政策',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '装备维修费用',
    plain: '装备用久了要花钱修，修不起就只能换一件新的',
    desc: '维修按耐久缺口收费，越高级的装备单价越高，维修失败会降上限，拆解可回收部分材料',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '稀缺资源争夺',
    plain: '地图上只有几处矿脉，多方抢同一块地方开采',
    desc: '矿脉按周期产出，占领要持续驻守，被夺走后产出归对方，产出速率随驻守人数上升',
    group: 'economy', weight: 'support',
    tags: ['competitive']
  },
  {
    name: '掉落自动吸附',
    plain: '靠近的掉落物会自己飞进背包，不用一件件捡',
    desc: '吸附有半径与延迟，背包满时掉落留在原地，稀有物品要手动确认，吸附可以关闭',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '资源上限封顶',
    plain: '每种资源都有存量上限，满了就再多也装不下',
    desc: '超过上限的产出直接浪费，上限靠仓库与科技提升，接近上限时界面提示，转化可缓解溢出',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '离线收益结算',
    plain: '关掉游戏后角色继续干活，回来时一次性结算',
    desc: '离线按在线效率的固定比例结算，上限为若干小时，回来时弹出结算面板，领取需要登录',
    group: 'economy', weight: 'core',
    tags: []
  },
  {
    name: '价格波动买卖',
    plain: '货物价格随时间起伏，低价时买入再高价卖出',
    desc: '价格按区域供需与事件波动，买卖量大时价格移动，跨区运输要花时间与运费',
    group: 'economy', weight: 'core',
    tags: []
  },
  {
    name: '以物易物换汇',
    plain: '没有通用货币，货物之间按固定比率直接交换',
    desc: '每种货物对其他货物的兑换比率由稀缺度决定，交换有摩擦损耗，中间货物充当等价物',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '库存与产能匹配',
    plain: '仓库装不下的产出会堵住产线，必须算好比例',
    desc: '每种成品的消耗速度不同，库存积压会反压上游，玩家靠限流阀与缓存仓调节',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '局内局外货币分离',
    plain: '一局里挣的钱带不出去，只能换成另一种货币',
    desc: '局内货币在结算时按比例折算为局外货币，折损率随难度变化，局外货币用于永久解锁',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '抽卡保底',
    plain: '随机抽取角色或装备，抽够次数时必定出稀有',
    desc: '卡池标注概率与保底次数，计数跨池继承，重复获得转为碎片，碎片可兑换指定物品',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '战利品分配',
    plain: '一场战斗结束后，由队伍成员决定战利品归谁',
    desc: '分配方式有自由拾取、队长分配与随机骰点，需求优先于贪婪，分配记录可查',
    group: 'economy', weight: 'support',
    tags: ['local']
  },
  {
    name: '食材腐坏',
    plain: '食材放久了会腐败，吃下已经腐败的食材会生病',
    desc: '每份食材记新鲜度，随温度与时间下降，冷藏延长保质期，腌制可把食材转成耐放形态',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '负重影响移速',
    plain: '身上背的东西越重，跑起来就越慢也越费体力',
    desc: '移速按负重比例下降，超重时无法冲刺与攀爬，卸货点决定单次探索半径',
    group: 'economy', weight: 'support',
    tags: []
  },
  {
    name: '资源点占领与产出',
    plain: '占领地图上的产出点后，按时间自动进账资源',
    desc: '占领点有守军与建设进度，被攻击时产出中断，产出按占领时长结算，可升级提高速率',
    group: 'economy', weight: 'support',
    tags: ['online']
  },

  // 成长与构筑 25
  {
    name: '技能树分叉',
    plain: '技能按树状排布，点了一条分支就锁住另一条',
    desc: '每个节点有前置与点数消耗，同层分支互斥，洗点要付费道具，节点效果按顺序叠加',
    group: 'growth', weight: 'core',
    tags: []
  },
  {
    name: '装备词条随机',
    plain: '同一件装备每次掉落时都带有不同的附加属性',
    desc: '词条从池子里按权重抽取，词条数量随品质上升，重铸可换词条但会掉品质',
    group: 'growth', weight: 'core',
    tags: []
  },
  {
    name: '套装效果',
    plain: '穿齐同一套的几件装备，会额外激活一条加成效果',
    desc: '套装按件数分档，三件与五件各给一档，混搭两套时只生效件数多的一套',
    group: 'growth', weight: 'support',
    tags: []
  },
  {
    name: '等级与经验曲线',
    plain: '打怪给经验，攒够数量就升一级，属性随之上涨',
    desc: '经验需求按等级指数增长，越级击杀有加成，等级差过大时经验衰减，满级后转成资源',
    group: 'growth', weight: 'core',
    tags: []
  },
  {
    name: '每局构筑重置',
    plain: '每一局从零开始攒能力，死了就全部清空重来',
    desc: '局内获得的加成一局结束即清空，只有少量永久解锁跨局保留，随机池保证每局不同',
    group: 'growth', weight: 'core',
    tags: []
  },
  {
    name: '天赋点重置成本',
    plain: '修改天赋要花道具，改得越频繁花费也就越高',
    desc: '洗点消耗随次数递增，一段时间不用会回落，部分节点锁定不可洗，重置清空适应加成',
    group: 'growth', weight: 'support',
    tags: []
  },
  {
    name: '职业转职',
    plain: '角色到一定等级后可以转成另一个职业继续练',
    desc: '转职保留等级与部分技能，装备需求随之改变，转职有冷却与任务门槛，可回退一次',
    group: 'growth', weight: 'core',
    tags: []
  },
  {
    name: '技能符文改造',
    plain: '同一技能插上不同的符文，效果方向随之改变',
    desc: '每个技能有若干符文槽，符文改变范围、伤害类型或附加状态，同一技能只能装一枚',
    group: 'growth', weight: 'support',
    tags: []
  },
  {
    name: '属性点分配',
    plain: '升级给点数，玩家自己加到力量敏捷等属性上',
    desc: '属性点不可自由撤回，不同属性影响不同数值，极端加点解锁专属被动，重置成本高',
    group: 'growth', weight: 'support',
    tags: []
  },
  {
    name: '武器强化等级',
    plain: '用材料把武器升到更高等级，数值随之提高一档',
    desc: '强化逐级消耗材料，失败会掉一级，保护道具可防掉级，满级解锁额外词条',
    group: 'growth', weight: 'support',
    tags: []
  },
  {
    name: '附魔与词缀',
    plain: '给装备加上一层魔法属性，属性类型随机生成',
    desc: '附魔占用词缀位，同类词缀互斥，等级越高数值区间越大，洗附魔消耗稀有材料',
    group: 'growth', weight: 'support',
    tags: []
  },
  {
    name: '卡组构筑与抽牌',
    plain: '玩家自己组一副牌，战斗中按抽牌顺序依次出牌',
    desc: '牌组有张数下限，每次固定抽几张，打出的牌进弃牌堆，洗牌后重抽，费用决定节奏',
    group: 'growth', weight: 'core',
    tags: []
  },
  {
    name: '遗物叠加',
    plain: '每局捡到的小物件长期生效，效果彼此叠加起来',
    desc: '遗物不占卡组位，取得后永久生效，同类遗物按加法或乘法叠加，部分遗物互相克制',
    group: 'growth', weight: 'support',
    tags: []
  },
  {
    name: '被动效果连锁',
    plain: '一件装备的触发条件，可以由另一件装备补足',
    desc: '被动按触发顺序结算，同一次触发可以连锁多次，连锁上限防止无限循环',
    group: 'growth', weight: 'support',
    tags: []
  },
  {
    name: '宠物养成',
    plain: '玩家养一只随从，随从跟着升级并一起参与战斗',
    desc: '随从有独立等级与技能，喂食与同行提升亲密度，亲密度解锁被动，死亡后要复活',
    group: 'growth', weight: 'support',
    tags: []
  },
  {
    name: '基地升级',
    plain: '升级基地里的设施，解锁新的生产项目与功能',
    desc: '设施分级消耗资源与时间，升级期间功能停用，等级决定可造物品与容量，外观随之变化',
    group: 'growth', weight: 'core',
    tags: []
  },
  {
    name: '科技树解锁',
    plain: '研究一项科技解锁一批内容，研究过程要花时间',
    desc: '科技有前置依赖与研究时长，实验室数量决定并行条数，越级研究加价，完成后全局生效',
    group: 'growth', weight: 'core',
    tags: []
  },
  {
    name: '声望与转生',
    plain: '把当前进度清零，换成永久加成之后重新开始',
    desc: '转生按累计进度换算声望点，声望点买永久增益，转生次数解锁新内容，需求逐次提高',
    group: 'growth', weight: 'support',
    tags: []
  },
  {
    name: '成就解锁内容',
    plain: '完成特定条件后解锁隐藏的角色，或解锁关卡',
    desc: '成就条件写死在表里，达成后立即发放，隐藏条件不提示，全收集给一件纪念物',
    group: 'growth', weight: 'support',
    tags: []
  },
  {
    name: '熟练度与专精',
    plain: '用同一把武器越多，对它越熟练，数值也越好',
    desc: '熟练度按使用次数累计，达到阈值解锁专精被动，换武器不重置，专精只能选一条',
    group: 'growth', weight: 'support',
    tags: []
  },
  {
    name: '消耗品制造',
    plain: '用采集到的材料在现场制作药水、弹药与补给',
    desc: '制作消耗材料与时间，成品占背包格，制作台等级决定可造种类，失败率随品质下降',
    group: 'growth', weight: 'support',
    tags: []
  },
  {
    name: '成长上限与软锁',
    plain: '能力涨到一个数值就停住，要靠别的东西突破',
    desc: '属性有硬上限，突破需要特定材料或剧情道具，上限前的成长速度递减，卡点给出提示',
    group: 'growth', weight: 'support',
    tags: []
  },
  {
    name: '装备重量与流派',
    plain: '装备越重防护越高，穿轻装则闪避动作更灵活',
    desc: '重量分轻中重三档，每档改变翻滚距离与受击硬直，超重无法闪避，混搭按总重判定',
    group: 'growth', weight: 'support',
    tags: []
  },
  {
    name: '双职业混搭',
    plain: '角色同时修两个职业，各自取一部分技能来用',
    desc: '主职业决定基础属性，副职业提供技能槽，两职业等级独立计算，混搭有技能数惩罚',
    group: 'growth', weight: 'support',
    tags: []
  },
  {
    name: '队伍编制与替换',
    plain: '上阵人数有限，玩家可以从候补队员里换人上场',
    desc: '队伍有人数上限，换人消耗行动或时间，候补按固定比例获得经验，阵亡后需要休整',
    group: 'growth', weight: 'support',
    tags: []
  },

  // 行动节奏与调度 23
  {
    name: '行动顺序排定',
    plain: '谁能先动由速度与状态算出，插队会打乱后面所有人的次序',
    desc: '插入行动会改变后面所有人的次序，当前是谁就只能操作谁，可以跳过，跳过后不回补',
    group: 'time', weight: 'core',
    tags: []
  },
  {
    name: '行动点数',
    plain: '每次刷新给固定点数，移动与攻击各自消耗点数',
    desc: '每次刷新回满点数，不同动作消耗不等，未用点数不保留，点数上限靠装备与增益提升',
    group: 'time', weight: 'core',
    tags: []
  },
  {
    name: '指令排队下达',
    plain: '战况持续推进，玩家随时把指令排进队列，系统按序执行',
    desc: '指令带延迟生效，玩家一次排好几条路径与目标，队列按先后执行，队列长度有上限',
    group: 'time', weight: 'core',
    tags: []
  },
  {
    name: '时间循环重来',
    plain: '一段时间后世界重置，玩家带着记忆重新来过',
    desc: '世界不断向前推进，循环长度固定，重置时只保留跨循环知识，关键事件必须按时触发',
    group: 'time', weight: 'core',
    tags: []
  },
  {
    name: '倒计时压力',
    plain: '屏幕上挂着倒计时，时间一到就判失败或扣分',
    desc: '倒计时在关键节点开始，完成目标可以加时，动作耗时直接吃表，超过时限触发惩罚',
    group: 'time', weight: 'support',
    tags: []
  },
  {
    name: '时间轴排队施法',
    plain: '所有人的动作排在一条时间轴上，按时序结算',
    desc: '每个动作占一段时间轴，速度决定长度，中途可以被打断，插入技能把后续动作往后推',
    group: 'time', weight: 'core',
    tags: []
  },
  {
    name: '昼夜轮换',
    plain: '白天与黑夜交替出现，两个时段能做的事不同',
    desc: '昼夜按固定时长切换，夜里的敌人与商人不同，光照改变视野范围与隐蔽效果',
    group: 'time', weight: 'support',
    tags: []
  },
  {
    name: '体力行动条',
    plain: '行动之前要等行动条充满，条子长短由速度决定',
    desc: '行动条按速度累积，满格才能出手，插队技能改变进度，被打断则清空进度',
    group: 'time', weight: 'support',
    tags: []
  },
  {
    name: '同轮接续连招',
    plain: '一名角色出手后，另一名接着补上一段，形成连续打击',
    desc: '接续靠角色之间的羁绊解锁，前后顺序影响效果，接上的段数有上限，错过时机就断',
    group: 'time', weight: 'support',
    tags: []
  },
  {
    name: '开打前布置',
    plain: '开打之前把站位与初始目标摆好，这些设定决定第一波接触的成败',
    desc: '摆位阶段没有干扰，开局后中途可以重新调整一次，调整窗口很短，对面同时静止',
    group: 'time', weight: 'support',
    tags: []
  },
  {
    name: '时间加速减速',
    plain: '玩家能调快或调慢时间流速，用来处理不同局面',
    desc: '时间流速可以调快调慢，减速用于精细操作，两者共用一条能量槽，耗尽后回到常速',
    group: 'time', weight: 'support',
    tags: []
  },
  {
    name: '慢动作瞄准',
    plain: '按住键进入慢动作，用更长的时间完成一次精瞄',
    desc: '慢动作期间敌人与子弹同步变慢，玩家转向不受影响，持续时间有限，冷却很长',
    group: 'time', weight: 'support',
    tags: []
  },
  {
    name: '时间回溯',
    plain: '角色死后可以倒回几秒之前，重新走一遍这段',
    desc: '回溯记录最近若干秒的位置与状态，使用次数有限，回溯之后敌人状态一并还原',
    group: 'time', weight: 'core',
    tags: []
  },
  {
    name: '赛季与刷新周期',
    plain: '每隔一段时间重置排名与奖励，重新开始竞争',
    desc: '赛季按固定周数重置，段位按上赛季成绩继承，奖励在结算时发放，期间任务不重置',
    group: 'time', weight: 'support',
    tags: ['online']
  },
  {
    name: '冷却与充能',
    plain: '技能用过要等冷却，充能类可以攒几次再释放',
    desc: '冷却按秒计时，充能类最多存若干层，层数用完进入长冷却，缩减属性影响计时',
    group: 'time', weight: 'support',
    tags: []
  },
  {
    name: '每日任务刷新',
    plain: '每天刷新一组任务，做完之后等第二天再来一批',
    desc: '任务每天在固定时刻刷新，未完成不累积，刷新次数可用道具增加，奖励随难度分级',
    group: 'time', weight: 'support',
    tags: []
  },
  {
    name: '等待与跳过',
    plain: '长流程可以跳过，但跳过要付代价或承担风险',
    desc: '等待随游戏推进而累积，跳过消耗资源，跳过后的结果按概率结算，不能跳过的节点会标注',
    group: 'time', weight: 'support',
    tags: []
  },
  {
    name: '相位轮转',
    plain: '规划段与执行段交替进行，一段用来写指令一段用来结算',
    desc: '规划阶段双方各自写指令且互相看不见，执行阶段按同一时间轴一起结算，两个阶段时长固定，切换时重置临时状态',
    group: 'time', weight: 'core',
    tags: []
  },
  {
    name: '行动耗时计费',
    plain: '每个动作都要花时间，时间本身就是这局的资源',
    desc: '动作耗时写死在表里，同一段里做的事越多越慢，时间耗尽即结束，赶时间要付代价',
    group: 'time', weight: 'core',
    tags: []
  },
  {
    name: '存档限制',
    plain: '存档次数有上限，读档会丢掉最近的一部分进度',
    desc: '存档点由关卡布置，手动存档有次数限制，读档回到最近节点，死亡会清空临时资源',
    group: 'time', weight: 'support',
    tags: []
  },
  {
    name: '同段位移结算',
    plain: '同一段时间里所有人的移动一起结算，撞到同一个位置按规则判定',
    desc: '同段内的移动同时生效，目标格被同时占用时按速度与体积判定，结果对所有人同时生效',
    group: 'time', weight: 'support',
    tags: []
  },
  {
    name: '多线调度指挥',
    plain: '同一时刻给几处战场分别指派目标，玩家决定哪一处先拿到资源',
    desc: '几处战场并行推进，玩家随时改派各自的目标，改派不消耗资源，手速决定同时管几处',
    group: 'time', weight: 'support',
    tags: []
  },

  // 空间与关卡交互 25
  {
    name: '可破坏地形',
    plain: '墙体与地板能被打掉，打掉之后路线随之改变',
    desc: '地形块有独立耐久，打穿后露出新通路，塌方会压住单位，破坏留下的缺口不能复原',
    group: 'space', weight: 'core',
    tags: []
  },
  {
    name: '高低差与掩体',
    plain: '地形分成高低两层，站在高处打低处会占优势',
    desc: '高度差影响射程与命中，高处视野更远，爬上去要花时间，跌落造成伤害',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '传送与快速旅行',
    plain: '走到过的地点可以标记下来，之后直接传送过去',
    desc: '标记点要先探索解锁，传送消耗资源，战斗状态禁止传送，部分区域限制进入',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '门禁与钥匙',
    plain: '被锁住的区域，必须找到对应的钥匙才能进入',
    desc: '钥匙藏在别的区域，同色钥匙开同色门，钥匙可消耗也可保留，门后放主线目标',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '环境陷阱',
    plain: '场景里布满机关，踩中就会掉血或者被关在里面',
    desc: '陷阱按地形布置，可以提前发现与拆除，也能引敌人踩上去，重置后恢复',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '机关与开关联动',
    plain: '按顺序扳动开关才能开门，顺序错了就得重来',
    desc: '开关与门之间连线，多个开关需要同时或按序触发，错误顺序会触发惩罚机关',
    group: 'space', weight: 'core',
    tags: []
  },
  {
    name: '地形改造',
    plain: '玩家能挖掉或填上地块，自己改出一条行走路线',
    desc: '挖掘与填充消耗工具耐久，改动立即影响寻路，支撑不足会塌方，改造范围有边界',
    group: 'space', weight: 'core',
    tags: []
  },
  {
    name: '光照与视野遮挡',
    plain: '光照明亮处看得清楚，暗处只能看到物体轮廓',
    desc: '光源决定可见范围，遮挡物挡住视线，玩家可熄灯潜行，也可带灯换视野与暴露',
    group: 'space', weight: 'core',
    tags: []
  },
  {
    name: '声音传播与噪声',
    plain: '角色跑动会发出声音，声音会把附近的敌人引过来',
    desc: '噪声按材质与动作衰减，敌人循声搜索，扔东西可以引开守卫，雨声掩盖脚步',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '水位与液体流动',
    plain: '水会往低处流，涨水的时候会淹掉一部分通路',
    desc: '液体按格子扩散，堵住水口可以改变流向，涨潮与开闸控制水位，淹水会冲走物件',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '空间折叠',
    plain: '同一扇门通向不同的房间，空间首尾可以相接',
    desc: '房间之间的连接不按几何排布，走到边界会从另一侧出现，玩家靠标记记住真实方位',
    group: 'space', weight: 'core',
    tags: []
  },
  {
    name: '顺序锁与密码',
    plain: '门锁要输入密码或按对顺序，线索藏在场景里',
    desc: '密码由场景线索推出，输错有次数限制，部分门锁可以用工具撬开，撬开留下痕迹',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '可推箱子',
    plain: '箱子可以推着走，推到哪里就会在哪里堵住路口',
    desc: '箱子只能推不能拉，推到墙角就卡死，箱子压住开关保持开启，堆叠起来可以垫高',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '移动平台',
    plain: '平台按固定路线来回移动，玩家要踩准上下时机',
    desc: '平台有周期与速度，站上去会跟着位移，被夹到会受伤，部分平台由开关控制',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '破墙开新路',
    plain: '承重墙可以炸开，炸开之后出现一条新的捷径',
    desc: '爆炸会惊动周围敌人，炸开的缺口改变寻路，承重结构受损会引发连锁塌方',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '物流传送带',
    plain: '玩家铺设传送带，把货物从一端运送到另一端',
    desc: '传送带按方向搬运，可以分流与合并，堵塞时货物堆积，转弯与地下段占用额外地块',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '分层地图切换',
    plain: '同一地点有地上与地下两层，随时可以切换过去',
    desc: '两层各自独立计算时间与敌人，切换需要入口，地下层的行动影响地表状态',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '迷宫生成',
    plain: '每次开局随机生成迷宫，路线与出口都会变化',
    desc: '迷宫按房间与走廊拼接，保证连通且出口唯一，随机种子可以复现，难度随层数上升',
    group: 'space', weight: 'core',
    tags: []
  },
  {
    name: '视野迷雾',
    plain: '没有走过的地方是黑的，走过去才会看见内容',
    desc: '迷雾按角色视野半径揭开，揭开后保持可见，敌人会从迷雾里出现，迷雾可被道具清除',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '载具与载具空间',
    plain: '载具既是交通工具，也是可以走进去的一层空间',
    desc: '载具内部可以走动与操作设备，外部按物理行驶，进出载具要停稳，载具可被摧毁',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '建造与拆除',
    plain: '玩家能在地图上盖建筑，不满意可以拆掉重盖',
    desc: '建筑占格子并消耗材料，拆除返还部分材料，建筑之间要留通路，阻挡会卡住寻路',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '射击线遮挡',
    plain: '子弹会被墙体挡住，只有露出来的部分能打到',
    desc: '射线判定穿过格点，墙体按厚度吸收伤害，可击穿的材质穿透后衰减，站位决定暴露面',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '单向门与捷径',
    plain: '推开就不能再回头的门，走通了才会接回主路',
    desc: '单向门只在探索时开放，回头要绕远路，捷径打开后连通前后区域，节省往返时间',
    group: 'space', weight: 'support',
    tags: []
  },
  {
    name: '安全区收缩',
    plain: '场地边界不断缩小，留在外面的人会持续掉血',
    desc: '安全区按时间向内收缩，圈外掉血速度递增，缩圈位置可以预判，圈内资源成为争夺点',
    group: 'space', weight: 'core',
    tags: ['competitive']
  },
  {
    name: '多层潜入路径',
    plain: '同一栋楼有多条进入路线，通风管与正门都行',
    desc: '每条路径对应不同的守卫与门禁，通风管窄且慢，正门快但被看见，路线可以提前侦查',
    group: 'space', weight: 'support',
    tags: []
  },

  // 社交与多人 20
  {
    name: '同屏合作分工',
    plain: '两名玩家在同一屏幕上各管一摊，缺一个人都不行',
    desc: '两人共用一个画面，各自操作不同角色或面板，一方掉线另一方的操作受限，复活要等对方',
    group: 'social', weight: 'core',
    tags: ['local']
  },
  {
    name: '非对称对抗',
    plain: '双方的人数和能力都不对等，一边强一边人多',
    desc: '攻守双方规则不同，守方布置陷阱与监控，攻方人数更多，平衡靠场景与时限调节',
    group: 'social', weight: 'core',
    tags: ['online', 'competitive']
  },
  {
    name: '异步留言与幽灵',
    plain: '别的玩家留下的痕迹会出现在你自己的世界里',
    desc: '留言与残影按时间戳插入，玩家可以选择查看，残影不参与战斗，留言可以被点赞',
    group: 'social', weight: 'support',
    tags: ['async']
  },
  {
    name: '交易与赠送',
    plain: '玩家之间直接交换东西，或者把东西送给别人',
    desc: '交易需要双方确认，赠送有每日次数上限，贵重物品有绑定限制，交易记录可查',
    group: 'social', weight: 'support',
    tags: ['online']
  },
  {
    name: '队伍指挥与标记',
    plain: '玩家在地图上打标记，队友看到后自己去执行',
    desc: '标记有类型与时限，队长可以强制指派，标记显示在视野边缘，语音与标记互相替代',
    group: 'social', weight: 'support',
    tags: ['online']
  },
  {
    name: '观战与弹幕互动',
    plain: '不玩的人可以观看，还能用弹幕影响场上局面',
    desc: '观战有延迟，观众投票可以给选手加资源或加障碍，投票次数有限，互动可以关闭',
    group: 'social', weight: 'support',
    tags: ['online']
  },
  {
    name: '排行榜与赛季',
    plain: '把玩家的成绩排成一份榜单，按名次发放奖励',
    desc: '榜单按周期结算，同分按达成时间排序，前若干名有额外奖励，作弊会被剔除',
    group: 'social', weight: 'support',
    tags: ['online', 'competitive']
  },
  {
    name: '联机副本分工',
    plain: '一队人分好职责进入副本，缺一个位置就打不动',
    desc: '副本需要坦克治疗输出三类职责，职责由装备决定，缺位时按比例削弱机制，可以补位',
    group: 'social', weight: 'core',
    tags: ['online']
  },
  {
    name: '语音与快捷指令',
    plain: '玩家用快捷指令喊话，减少打字与开麦的成本',
    desc: '指令绑在轮盘上，按情境自动切换内容，滥用有冷却，语音转文字显示在队伍频道',
    group: 'social', weight: 'support',
    tags: ['online']
  },
  {
    name: '背叛与投票',
    plain: '玩家可以在中途背叛队友，再由投票决定处置',
    desc: '背叛会暴露身份并给出奖励，其余玩家发起投票，票数过半放逐，被放逐者转为旁观',
    group: 'social', weight: 'support',
    tags: ['online', 'competitive']
  },
  {
    name: '接力与轮换操作',
    plain: '同一局里几个人依次上场，死了之后就换下一位',
    desc: '每人一条命，死亡后自动换人，轮换有次数上限，场下角色按固定速度回复状态',
    group: 'social', weight: 'core',
    tags: ['local']
  },
  {
    name: '观众干预',
    plain: '场外的观众可以改变场上出现的资源与事件类型',
    desc: '观众消耗积分投放事件，事件按概率生效，主播可以设置黑白名单，互动有频率上限',
    group: 'social', weight: 'support',
    tags: ['online']
  },
  {
    name: '好友助战',
    plain: '借用好友的角色顶上一个位置，不用对方在线',
    desc: '助战角色按好友当前配置复制，使用次数有限，助战不消耗对方资源，结束后留记录',
    group: 'social', weight: 'support',
    tags: ['async']
  },
  {
    name: '竞速排名',
    plain: '比谁先跑到终点，成绩会被记录在公开榜单上',
    desc: '计时从开局到通关，中途死亡不加时，榜单按角色与装备分栏，录像可以回看',
    group: 'social', weight: 'support',
    tags: ['competitive']
  },
  {
    name: '阵营战与领地',
    plain: '玩家分成几方势力，争夺地图上的据点与地盘',
    desc: '据点按周期结算归属，占领要持续投入人力，阵营人数可以失衡，弱势方有加成',
    group: 'social', weight: 'core',
    tags: ['online']
  },
  {
    name: '双人合体操作',
    plain: '两人分别控制同一角色的两半，动作必须合上',
    desc: '一个角色拆成两个可动部件，两名玩家的输入同时生效，动作不同步就互相拖累',
    group: 'social', weight: 'core',
    tags: ['local']
  },
  {
    name: '师徒与传承',
    plain: '老玩家带新玩家一起推图，双方都拿到额外奖励',
    desc: '结为师徒要完成一次组队，师傅按徒弟进度领奖，徒弟出师后关系解除，名额有限',
    group: 'social', weight: 'support',
    tags: ['online']
  },
  {
    name: '共享资源池',
    plain: '几个人共用一份钱与物资，花掉谁的都是同一份',
    desc: '资源池由全队共用，支出需要确认或按权限放行，个别人可以私藏，被发现会扣分',
    group: 'social', weight: 'support',
    tags: ['local']
  },
  {
    name: '决斗邀请',
    plain: '玩家向另一个玩家发起单挑，对方可以拒绝应战',
    desc: '决斗在独立场地进行，胜负不影响主线进度，连胜会提高匹配等级，拒绝有冷却',
    group: 'social', weight: 'support',
    tags: ['competitive']
  },
  {
    name: '异步接力挑战',
    plain: '一队人接力打同一关卡，每人只负责其中一段',
    desc: '每段结束后存档交给下一位，失误计入总成绩，段数可以自定义，中途退出算放弃',
    group: 'social', weight: 'core',
    tags: ['async']
  },

  // 信息与认知 25
  {
    name: '线索拼合与推理',
    plain: '把散落在各处的线索拼在一起，推出唯一答案',
    desc: '线索有来源与可信度，玩家在推理板上连线，错误结论推进错误分支，可以回头修改',
    group: 'info', weight: 'core',
    tags: []
  },
  {
    name: '证据链与矛盾指认',
    plain: '在对话里找出与证据矛盾的句子，当场指出来',
    desc: '每句证词对应一条记录，指认需要选中正确证据，指错会失去信任，信任耗尽结束询问',
    group: 'info', weight: 'core',
    tags: []
  },
  {
    name: '记忆与遗忘',
    plain: '角色会忘掉一些事情，玩家要靠在纸上记录补回来',
    desc: '记忆条目随时间模糊，模糊后细节出错，玩家可以写笔记固定内容，笔记本身也会丢',
    group: 'info', weight: 'core',
    tags: []
  },
  {
    name: '未知地图探索',
    plain: '地图一开始是空白的，每走一步才会画出一格',
    desc: '探索按格子揭示地形与资源，危险区要标记，重复走同一条路不再给信息，图鉴可导出',
    group: 'info', weight: 'core',
    tags: []
  },
  {
    name: '敌人感知与警戒值',
    plain: '敌人身上有警戒条，看见玩家之后一点点涨满',
    desc: '警戒值按距离与遮挡累积，满格触发搜索与增援，躲进阴影会下降，声音也会加值',
    group: 'info', weight: 'core',
    tags: []
  },
  {
    name: '伪装与身份',
    plain: '换上别人的衣服混进人群，身份被识破就暴露',
    desc: '伪装按阵营与场景生效，举止异常会加怀疑值，验身环节必须对上证件，暴露后难脱身',
    group: 'info', weight: 'core',
    tags: []
  },
  {
    name: '谎言与信任',
    plain: '有人在对玩家说谎，玩家要判断该相信哪一个人',
    desc: '每个角色有信任度，说谎者给的信息与事实有出入，信任度影响他能给出的线索数量',
    group: 'info', weight: 'support',
    tags: []
  },
  {
    name: '情报购买',
    plain: '花钱从线人那里购买情报，真假各占一半比例',
    desc: '情报按价格分级，越贵的越具体，假情报会引导玩家走错路，回头可以找卖家算账',
    group: 'info', weight: 'support',
    tags: []
  },
  {
    name: '对话选项与说服',
    plain: '对话给出几个选项，选对了对方才会松口交底',
    desc: '选项按已知道具与身份解锁，说服有成功率，失败后对方提高戒心，部分选项不可回头',
    group: 'info', weight: 'support',
    tags: []
  },
  {
    name: '档案标签整理',
    plain: '把人物与事件都打上标签，再按标签查出关系',
    desc: '每条档案可以挂多个标签，标签之间可以合并，冲突标签标红，整理结果影响推理选项',
    group: 'info', weight: 'support',
    tags: []
  },
  {
    name: '时间线排序',
    plain: '把事件按发生时间排好，再从中找出空档位置',
    desc: '事件卡片拖到时间轴上，顺序错会提示矛盾，空档处藏着关键事件，时间轴可以导出',
    group: 'info', weight: 'support',
    tags: []
  },
  {
    name: '密码与加密破解',
    plain: '解开一段加密内容，破解方式由手里的线索决定',
    desc: '密码有提示与位数限制，错误输入留下痕迹，工具可以加速但会损坏一部分内容',
    group: 'info', weight: 'support',
    tags: []
  },
  {
    name: '听觉线索定位',
    plain: '靠声音判断方位与距离，看不见也能靠它摸过去',
    desc: '声音按方位与距离变化，不同材质的脚步声不同，玩家可以闭眼听，也可以造声试探',
    group: 'info', weight: 'support',
    tags: []
  },
  {
    name: '记忆回放',
    plain: '重放一段时间里发生过的事情，从中找出细节',
    desc: '回放可以停住与倒放，某些细节只在特定视角可见，回放次数有限，看太久会头晕',
    group: 'info', weight: 'support',
    tags: []
  },
  {
    name: '不可靠叙述',
    plain: '讲述者说的内容有偏差，玩家要靠旁证去纠正',
    desc: '同一事件在不同章节给出互相矛盾的版本，玩家选择相信哪一版，选择改变后续场景',
    group: 'info', weight: 'support',
    tags: []
  },
  {
    name: '观测与量子态',
    plain: '没有被观察时状态不定，看它一眼就会定下来',
    desc: '物件在被观察前保持多种可能，观察后固定一种，玩家可以刻意不看，代价是无法互动',
    group: 'info', weight: 'support',
    tags: []
  },
  {
    name: '语言与知识门槛',
    plain: '看不懂的文字要先学会，学会之后才能读懂内容',
    desc: '文本按语言分级，未掌握的显示为乱码，学习靠词典与对话，学成的语言解锁隐藏选项',
    group: 'info', weight: 'support',
    tags: []
  },
  {
    name: '笔记与推理板',
    plain: '玩家自己在推理板上贴线索，连出一张关系图',
    desc: '线索可以拖动与连线，连线被系统判定对错，判定通过才推进，板上空间有限',
    group: 'info', weight: 'core',
    tags: []
  },
  {
    name: '提示与直觉系统',
    plain: '卡住时给出一句提示，提示的粗细由难度决定',
    desc: '提示按停留时长与尝试次数触发，难度越高提示越含糊，用提示不影响评价但记录次数',
    group: 'info', weight: 'support',
    tags: []
  },
  {
    name: '隐藏信息收集',
    plain: '场景里藏着一些可选的内容，找到了才看得到',
    desc: '隐藏内容不计入主线，收集进度单独统计，部分隐藏内容改变结局，收集品可以交换',
    group: 'info', weight: 'support',
    tags: []
  },
  {
    name: '假线索与误导',
    plain: '场景里有故意放下的错误线索，信了就会走偏',
    desc: '假线索与真线索外观一致，来源可疑，识破要靠交叉验证，信错会浪费一段流程',
    group: 'info', weight: 'support',
    tags: []
  },
  {
    name: '多视角切换',
    plain: '在几个人物之间来回切换，各人看到的东西不同',
    desc: '每名角色有独立视野与信息，切换后场景重算可见范围，部分机关需要两人同时在场',
    group: 'info', weight: 'core',
    tags: ['local']
  },
  {
    name: '状态效果辨识',
    plain: '敌人身上的状态图标要自己辨认，认错会吃亏',
    desc: '状态按图标与颜色区分，未解锁的状态显示为问号，识别靠图鉴与试错，误判会选错手段',
    group: 'info', weight: 'support',
    tags: []
  },
  {
    name: '情报共享',
    plain: '队友探到的信息同步给全队，省去重复跑一趟',
    desc: '共享范围由队伍设置决定，情报有时效，过期自动清除，谎报会被标记，可以屏蔽某人',
    group: 'info', weight: 'support',
    tags: ['online']
  },
  {
    name: '追踪与反追踪',
    plain: '沿着痕迹追目标，同时要抹掉自己留下的痕迹',
    desc: '痕迹按时间衰减，雨天更难追踪，玩家可以绕路与伪造痕迹，被反追踪会遭遇伏击',
    group: 'info', weight: 'core',
    tags: []
  },
];

if (typeof module !== 'undefined') module.exports = window.GIG.data.mechanic;
