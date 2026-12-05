// 目标（goal）：80 条，一组
// goal 回答「做到什么算成」，只写一个可判定的达成条件，写清计数对象与阈值形态，不写达成路径。
// 分段：达成条件 42 条，守住与维持 22 条，对抗与排名 16 条；字段与取值范围见 docs/schema.md。
// bans 与 requires 一律为空数组。
if (typeof window === 'undefined') { global.window = {}; }

window.GIG = window.GIG || {};
window.GIG.data = window.GIG.data || {};
window.GIG.data.goal = [
  // 达成条件 42
  {
    name: '凑齐钥匙牌',
    plain: '货架上的钥匙牌凑成一套放进匣子，匣盖合上时判定成立',
    desc: '成立看匣盖合上时的清点结果，作废看缺牌或匣子离手',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '抓齐药方药材',
    plain: '药柜里凑齐药方所列的药材，抓药单盖章时判定成立',
    desc: '成立看抓药单上的盖章，作废看过期药材混入药包',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '集齐路引印章',
    plain: '路引上凑齐沿途关隘的印章，进城门时判定成立',
    desc: '成立看城门口的验章结果，作废看缺章或同一关隘盖两次',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '集齐星图残页',
    plain: '把散落的星图残页拼成一张，装订上轴时判定成立',
    desc: '成立看残页拼合后的页序核对，作废看缺页或错页',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '凑齐零件清单',
    plain: '工单所列的零件凑成一套，装进机壳时判定成立',
    desc: '成立看机壳扣合时的对单结果，作废看缺件或错件',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '集齐票根',
    plain: '柜台前的票根凑成一册，交到柜台窗口时判定成立',
    desc: '成立看柜台窗口的验册结果，作废看缺根或涂改',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '集齐货样',
    plain: '样品架上摆齐每种货样，质检员签字时判定成立',
    desc: '成立看质检员的签字，作废看货样受潮或被掉包',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '凑齐族谱页',
    plain: '散失的族谱缺页补成一册，祠堂封存时判定成立',
    desc: '成立看封存时的页码核对结果，作废看页序错乱或缺页',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '天亮前送货到门',
    plain: '天亮判定时货箱落在收货门内，货单上盖着验货章',
    desc: '成立看货单上的验货章，作废看货箱拆封或过了天亮',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '密信送达',
    plain: '密信交到收信人手里且火漆封口未破，拆封时判定成立',
    desc: '成立看收信人拆封时火漆封口未破，作废看封口在途中破开',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '病人送上手术台',
    plain: '伤员抬上手术台，医生接手并在转运单上签收时判定成立',
    desc: '成立看转运单上医生的签收，作废看伤员途中断气',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '补给送到哨位',
    plain: '弹药箱送到前沿哨位，值班哨兵签收时判定成立',
    desc: '成立看值班哨兵点箱后的签收，作废看箱数不符或封条断开',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '气密舱收件',
    plain: '包裹送进气密舱并锁上内门，锁闭灯亮时判定成立',
    desc: '成立看锁闭灯亮起的时刻，作废看内门未锁或外门开启',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '种袋送到田垄',
    plain: '一袋种子送到田垄起点的木桩旁，农户拆封时判定成立',
    desc: '成立看农户拆封时的种袋，作废看种袋受潮或被掉包',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '证人送到法庭',
    plain: '证人走进法庭候审席并落座，法警登记在册时判定成立',
    desc: '成立看法警的登记记录，作废看证人中途脱离队伍',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '药箱送到疫区',
    plain: '药箱抬到疫区隔离栏外，防疫员签收时判定成立',
    desc: '成立看防疫员的签收，作废看封条断开或药箱被打开',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '邮包送到下一站',
    plain: '邮包送进下一站的邮袋间并交给站长，盖戳时判定成立',
    desc: '成立看站长的盖戳，作废看邮袋破损或邮包错投',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '清空仓库货架',
    plain: '仓库货架上的货箱搬到不剩，库管锁门时判定成立',
    desc: '成立看锁门时的货架检查，作废看货架上遗留货箱',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '排干矿井积水',
    plain: '矿井积水抽到水位线以下，巡检员测水时判定成立',
    desc: '成立看测水时的水位线读数，作废看水位回涨过线',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '清空待办信箱',
    plain: '待办信箱里的信件处理到不剩，邮戳盖完时判定成立',
    desc: '成立看收信窗口关闭时的信箱检查，作废看信箱里积压信件',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '肃清据点哨位',
    plain: '敌方据点里的哨位清到不剩，旗杆换旗时判定成立',
    desc: '成立看换旗时的哨位清点，作废看有哨位岗位遗留',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '疏散站台乘客',
    plain: '站台上的乘客经闸机疏散到站外，站长清场时判定成立',
    desc: '成立看站长清场时的站台检查，作废看站台上有人滞留',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '烧尽虫巢卵囊',
    plain: '虫巢里的卵囊用火焰烧到不剩，封巢门时判定成立',
    desc: '成立看封巢门时的卵囊清点，作废看有卵囊遗留',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '清空垃圾槽',
    plain: '飞船垃圾槽里的废料排出舱外，槽盖闭合时判定成立',
    desc: '成立看槽盖闭合时的槽位读数，作废看废料残留在槽内',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '销清案卷堆',
    plain: '案卷堆里的卷宗销号到不剩，书记员收卷时判定成立',
    desc: '成立看收卷时的销号表核对，作废看漏销一份卷宗',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '抵达撤离点',
    plain: '携带货箱走到地图边缘的撤离点，撤离灯亮起时判定成立',
    desc: '成立看撤离灯亮起的时刻，作废看货箱在途中遗落',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '抵达山口哨位',
    plain: '商队穿过山口走到对面哨位，哨兵放行时判定成立',
    desc: '成立看哨兵放行的手势，作废看货车在半途折返',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '抵达灯塔码头',
    plain: '小艇靠上礁石间的灯塔码头，系缆完成时判定成立',
    desc: '成立看缆绳套上系桩的时刻，作废看艇身触礁或缆绳崩断',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '抵达终点闸机',
    plain: '队伍走到赛道终点的闸机前，刷过通行卡时判定成立',
    desc: '成立看闸机的放行灯亮起，作废看闸机锁死或通行卡失效',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '抵达对岸渡口',
    plain: '渡船穿过江面靠上对岸的渡口，跳板落下时判定成立',
    desc: '成立看跳板落到码头的时刻，作废看船体进水超过吃水线',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '抵达信号塔下',
    plain: '探测车沿土路开到信号塔下，天线读数稳住时判定成立',
    desc: '成立看天线读数稳住的时刻，作废看探测车途中断电',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '抵达补给点',
    plain: '车队开进补给点停车线内，调度员点名时判定成立',
    desc: '成立看调度员点名时的车辆核对，作废看有车掉队',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '抵达观测站',
    plain: '登山队沿山脊走上山顶观测站，旗帜插上时判定成立',
    desc: '成立看旗帜插上时的队员清点，作废看队员在途中失踪',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '建成河上桥',
    plain: '桥板从此岸铺到对岸桥墩，通行测试通过时判定成立',
    desc: '成立看通行测试的结果，作废看桥板塌落或缆绳断开',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '建成城墙防线',
    plain: '城墙缺口用砖石封上，守军入驻哨位时判定成立',
    desc: '成立看守军入驻时的墙面检查，作废看缺口遗留',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '建成灌溉渠',
    plain: '渠道从水库接到田头的出水口，闸板开启放水时判定成立',
    desc: '成立看水流到田头出水口，作废看渠身渗漏导致断流',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '建成集市街',
    plain: '街口的摊位沿着街边搭成一排，开市锣响时判定成立',
    desc: '成立看开市锣响时的摊位清点，作废看缺摊或摊主无证',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '建成玻璃温室',
    plain: '玻璃顶盖在梁架上合拢，温度表升到作物线时判定成立',
    desc: '成立看温度表升到作物线的读数，作废看顶盖漏风或玻璃碎裂',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '建成输电线',
    plain: '电线杆立成一排通到村口，合闸送电时判定成立',
    desc: '成立看合闸送电的时刻，作废看线路断开或烧毁',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '建成铁轨线',
    plain: '铁轨从起点站台铺到终点站台，试运行车开过时判定成立',
    desc: '成立看试运行车开过的结果，作废看试运行车脱轨',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '建成水塔',
    plain: '水塔里的蓄水涨到塔身刻度线，闸阀开放时判定成立',
    desc: '成立看闸阀开放时的刻度读数，作废看塔身渗漏导致水位回落',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '建成灯塔',
    plain: '灯塔顶灯装好并点亮，光束扫过海面时判定成立',
    desc: '成立看光束扫过海面的时刻，作废看灯罩破损或灯芯熄灭',
    group: 'goal',
    requires: [],
    bans: []
  },
  // 守住与维持 22
  {
    name: '守住氧气读数',
    plain: '换班前的一段时间里，让舱内氧气读数不降到零线',
    desc: '成立看换班铃响时的氧气读数，作废看读数触到零线',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住炉温',
    plain: '天亮前的一段时间里，让炉温表指针不落到熄火线',
    desc: '成立看天亮时的炉温表读数，作废看指针触到熄火线',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住堤内水位',
    plain: '涨潮的一段时间里，让堤内水位不漫过堤顶的挡水石',
    desc: '成立看潮退时的水位读数，作废看水位漫过堤顶',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住灯塔油量',
    plain: '从入夜到天亮的时间里，让灯塔油箱的油量不见底',
    desc: '成立看天亮时的油箱读数，作废看油箱读数落到底线',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住电台信号',
    plain: '风暴来临的一段时间里，让电台信号强度读数不掉到零',
    desc: '成立看风暴过去时的信号读数，作废看信号强度归零',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住粮仓存量',
    plain: '从入冬到开春的一段时间里，让粮仓存粮读数不归零',
    desc: '成立看开春开仓时的存粮读数，作废看存粮读数归零',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住备用电量',
    plain: '停电的一段时间里，让备用电池的电量读数不归零',
    desc: '成立看市电恢复时的电量读数，作废看电量读数触零',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住围城城门',
    plain: '围城的一段时间里，让城门的门闩不被攻城锤撞断',
    desc: '成立看援军到达时的城门状况，作废看门闩被撞断',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住护盾读数',
    plain: '炮击持续的时间里，让护盾发生器的读数低于熔断线',
    desc: '成立看炮击停止时的护盾读数，作废看护盾熔断熄灭',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住药柜库存',
    plain: '疫情通报持续的时间里，让药柜里的库存读数不降到零',
    desc: '成立看通报解除时的药柜读数，作废看药柜见底',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住商会声望',
    plain: '集市开张的一段时间里，让商会声望读数不降到零',
    desc: '成立看闭市时的声望读数，作废看声望读数触零',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住队伍士气',
    plain: '撤退途中的一段时间里，让队伍士气条不落到零',
    desc: '成立看到达渡口时的士气条，作废看士气条触零',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住洪峰闸门',
    plain: '洪峰过境的一段时间里，让闸门的闸板不被水流冲开',
    desc: '成立看洪峰过去时的闸板状况，作废看闸板被冲开',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住营地火堆',
    plain: '风雪肆虐的一段时间里，让营地中央的火堆不熄灭',
    desc: '成立看日出时火堆上的明火，作废看火堆被风雪压灭',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住栏杆队列',
    plain: '开闸放行的一段时间里，让排队的人流不挤出隔离栏杆',
    desc: '成立看闸机关闭时的栏杆状况，作废看栏杆被挤倒',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住货仓温度',
    plain: '冷链运输的一段时间里，让货仓温度读数不升过线',
    desc: '成立看到站开仓时的温度读数，作废看温度读数过线',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住夜巡哨位',
    plain: '夜巡持续到天亮的时间里，让每个哨位上有人站岗',
    desc: '成立看天亮交班时的岗位核对，作废看哨位缺人',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住航线信标',
    plain: '渡船航行的一段时间里，让航线上的信标灯不熄灭',
    desc: '成立看靠岸时的信标灯状况，作废看信标灯熄灭',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住心跳读数',
    plain: '手术进行的一段时间里，让病人的心跳读数不归零',
    desc: '成立看缝合完成时的心跳读数，作废看心跳读数归零',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住引擎转速',
    plain: '货车爬坡的一段时间里，让引擎转速读数不落到零',
    desc: '成立看到达坡顶时的转速读数，作废看引擎熄火',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住温室水汽',
    plain: '收获前的一段时间里，让温室里的水汽读数不跌出作物线',
    desc: '成立看收获日的水汽读数，作废看水汽读数跌出作物线',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '守住账面余额',
    plain: '结算日前的一段时间里，让商号账本上的余额不为负',
    desc: '成立看结算日的余额读数，作废看余额读数为负',
    group: 'goal',
    requires: [],
    bans: []
  },
  // 对抗与排名 16
  {
    name: '入库产量压过对手',
    plain: '收工哨响时，己方仓库里的入库产量读数高过对手的读数',
    desc: '成立看收工哨响时的两边读数，作废看两边读数相等',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '送单数压过对手',
    plain: '日落时，己方送达的货单数读数高过对手的货单数读数',
    desc: '成立看日落时的两边货单数，作废看货单数相等',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '占点读数压过对手',
    plain: '终局钟响时，己方占住的据点读数高过对手占住的据点读数',
    desc: '成立看钟响时的两边据点读数，作废看据点读数相等',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '营业额压过对手',
    plain: '闭市时，己方摊位账本上的营业额读数高过对手的读数',
    desc: '成立看闭市时的两本账，作废看两本账读数相等',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '抢线冲过终点',
    plain: '己方车队抢在对手之前冲过终点线，计时牌亮起时判定成立',
    desc: '成立看计时牌上的名次，作废看名次落后于对手',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '击破读数压过对手',
    plain: '终局时，己方击破的敌方哨位读数高过对手击破的读数',
    desc: '成立看终局时的两边击破读数，作废看击破读数相等',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '工期进度压过对手',
    plain: '工期截止时，己方塔楼的施工进度条走得比对手远',
    desc: '成立看截止时的两条进度条，作废看两条进度条持平',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '榜单名次压过对手',
    plain: '榜单封榜时，己方在榜单上的名次排在对手之前',
    desc: '成立看封榜时的榜单名次，作废看名次排在对手之后',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '存活人数压过对手',
    plain: '终局时，己方留在场内的人数读数高过对手留在场内的人数',
    desc: '成立看终局时的场内人数，作废看两边人数相等',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '客流读数压过对手',
    plain: '闭馆时，己方展台闸机的客流读数高过对手展台的读数',
    desc: '成立看闭馆时的闸机计数，作废看两边计数相同',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '库存压过对手',
    plain: '截止时，己方仓库盘点的存货读数高过对手仓库的读数',
    desc: '成立看截止时的两仓盘点，作废看两仓读数相同',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '评分压过对手',
    plain: '评审落槌时，己方作品牌上的评分读数高过对手作品的评分',
    desc: '成立看落槌时的评分牌读数，作废看评分读数相同',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '拆解数压过对手',
    plain: '回收场收工时，己方拆解的零件数读数高过对手的零件数读数',
    desc: '成立看收工时的登记簿，作废看登记簿上读数相同',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '声望压过对手',
    plain: '会议散场时，己方在商会的声望读数高过对手的声望读数',
    desc: '成立看散场时的声望榜，作废看声望榜上读数相同',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '覆盖街区压过对手',
    plain: '截止时，己方电台覆盖的街区读数高过对手电台覆盖的读数',
    desc: '成立看截止时的覆盖图，作废看覆盖图上读数相同',
    group: 'goal',
    requires: [],
    bans: []
  },
  {
    name: '收成压过对手',
    plain: '收获日，己方田垄的收成读数高过对手田垄的收成读数',
    desc: '成立看收获日的粮仓读数，作废看两边粮仓读数相同',
    group: 'goal',
    requires: [],
    bans: []
  }
];
