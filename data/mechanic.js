// 机制（mechanic）：80 条，一组
// 字段与取值范围见 docs/schema.md。mechanic 回答「反复做的那个动作与操作对象」，每条写动作、对象与一个牵制代价。
// 十类动作各八条：位移、战斗、潜行、建造、经营、调查、社交、驾驶、演奏、照料。
// bans 只写在冲突明显的一侧：需要持续移动或静默等待的机制，排斥强制位移、强制开火与改变输入节拍的转折。
if (typeof window === 'undefined') { global.window = {}; }

window.GIG = window.GIG || {};
window.GIG.data = window.GIG.data || {};
window.GIG.data.mechanic = [
  // 位移 8
  { name: '钩索摆荡', plain: '甩出绳索挂住头顶的锚点荡过缺口，松手时机决定落点且空挥要吃后摇', desc: '写清锚点与松手的判定，扩写不写地形与敌人', group: 'mechanic', requires: [], bans: ['twist/脚下生根'] },
  { name: '蹬墙连跳', plain: '蹬墙借力向上连跳且每蹬一次耗掉一格抓握条，抓握条见底会直接坠落', desc: '写清墙面可蹬的判定与抓握回复条件，扩写不写画面', group: 'mechanic', requires: [], bans: ['twist/脚下生根'] },
  { name: '翻滚穿招', plain: '向摇杆方向翻滚穿过攻击，前半段有无敌帧覆盖且后摇会把背部露给敌人', desc: '写清无敌帧覆盖的范围与后摇的硬直，扩写不写武器', group: 'mechanic', requires: [], bans: [] },
  { name: '滑铲钻缝', plain: '助跑后滑铲钻过栏杆下沿的缝隙，滑铲途中无法起跳且起身要吃前摇', desc: '写清可钻缝隙的判定与起身前摇，扩写不写关卡布局', group: 'mechanic', requires: [], bans: [] },
  { name: '推箱挪位', plain: '推着货箱贴墙挪位去堵住整条通路，箱子卡进墙角后要退一步换边重推', desc: '写清货箱卡角的判定与换边的代价，扩写不写通路外的区域', group: 'mechanic', requires: [], bans: [] },
  { name: '信标换位', plain: '掷出信标后瞬移到信标所在的位置，信标被踩碎会让传送失效并转入回充计时', desc: '写清信标的存活判定与回充的起算点，扩写不写传送动画', group: 'mechanic', requires: [], bans: [] },
  { name: '冰面滑行', plain: '在冰面上靠惯性滑行且转向要提前松手，撞墙会清空当前累积的速度', desc: '写清惯性的衰减方式与撞墙判定，扩写不写冰面外观', group: 'mechanic', requires: [], bans: ['twist/脚下生根'] },
  { name: '跳板弹射', plain: '踩上跳板蓄力弹射过河且落点由蓄力条的区间判定，蓄过头会直接弹出界外', desc: '写清蓄力条的判定区间与出界后的处理，扩写不写河流', group: 'mechanic', requires: [], bans: [] },

  // 战斗 8
  { name: '弹反抢节奏', plain: '盯着敌人前摇亮起的瞬间按下格挡弹反成功打出对方硬直，按早会吃满伤害', desc: '写清前摇亮起与弹反窗口的判定，扩写不写敌人外形', group: 'mechanic', requires: [], bans: [] },
  { name: '蓄力重劈', plain: '按住攻击键蓄力后向前劈下，蓄满的一击方可破盾且蓄力期间无法移动', desc: '写清蓄满的判定与蓄力中被打断的结果，扩写不写武器来历', group: 'mechanic', requires: [], bans: [] },
  { name: '贴脸连打', plain: '贴到敌人身前连按攻击打出整套连段，每段收招有后摇且被反打会断连', desc: '写清连段的衔接判定与断连的条件，扩写不写角色', group: 'mechanic', requires: [], bans: [] },
  { name: '后撤风筝', plain: '边退边射击拉开与敌人的距离，换弹读条期间无法后退且被贴脸要硬接', desc: '写清后退速度与换弹读条的关系，扩写不写弹药种类', group: 'mechanic', requires: [], bans: ['twist/脚下生根'] },
  { name: '屏息狙击', plain: '按住屏息键稳住瞄准镜里的准星后开火，屏息槽见底时准星会乱晃且无法瞄稳', desc: '写清屏息槽的消耗与准星晃动的判定，扩写不写射程', group: 'mechanic', requires: [], bans: ['twist/脚下不停'] },
  { name: '绕后背刺', plain: '绕过敌人的视线走到背后触发背刺，背刺判定限于背部且前摇会被察觉', desc: '写清背部判定的范围与前摇被察觉的条件，扩写不写敌人阵营', group: 'mechanic', requires: [], bans: [] },
  { name: '陷阱诱杀', plain: '在路面布下捕兽夹把敌人引到落点触发，夹子触发后报废且要回收补充', desc: '写清触发判定与回收的代价，扩写不写敌人的来历', group: 'mechanic', requires: [], bans: [] },
  { name: '嘲讽拉怪', plain: '放出嘲讽把周围的怪拉成一团后一波清掉，嘲讽进入回充时怪会散开', desc: '写清嘲讽的范围与回充的起算点，扩写不写怪物种类', group: 'mechanic', requires: [], bans: [] },

  // 潜行 8
  { name: '视野锥潜行', plain: '贴着墙沿绕开守卫的视野锥，踏进视野锥会累积警戒值且满值触发追捕', desc: '写清视野锥的范围与警戒值的判定，扩写不写守卫种类', group: 'mechanic', requires: [], bans: ['twist/全图透视'] },
  { name: '投石引开', plain: '投出石子制造声响引开守卫，石子用尽后无法引开且回岗守卫会加密巡逻', desc: '写清声响的传播判定与石子的存量，扩写不写巡逻路线', group: 'mechanic', requires: [], bans: [] },
  { name: '暗处蹲守', plain: '躲进墙角的阴影里蹲着不动等守卫走到身边出手，挪动一步会暴露位置', desc: '写清阴影的判定与暴露的条件，扩写不写地点', group: 'mechanic', requires: [], bans: ['twist/脚下不停', 'twist/枪不离手'] },
  { name: '尾随跟踪', plain: '隔着人群跟住目标且目标回头时必须躲进遮挡，丢了目光要凭记忆找人', desc: '写清目标回头的判定与丢失目光的结果，扩写不写目标身份', group: 'mechanic', requires: [], bans: ['twist/脚下生根'] },
  { name: '撬锁听声', plain: '转动撬针去顶开锁芯，听见咔嗒声要停手且转过头会折断手里的撬针', desc: '写清咔嗒声的判定窗口与折针的代价，扩写不写锁的来历', group: 'mechanic', requires: [], bans: [] },
  { name: '换装混岗', plain: '换上抢来的守卫制服混进岗哨，贴靠同类的守卫时伪装条会掉光并被识破', desc: '写清伪装条的掉落条件，扩写不写制服的来历', group: 'mechanic', requires: [], bans: [] },
  { name: '攀管绕楼', plain: '攀着外墙的排水管绕到楼侧的窗边，窗内亮灯时要停手贴墙等灯灭后移动', desc: '写清窗内亮灯的判定与停手的代价，扩写不写楼的外观', group: 'mechanic', requires: [], bans: [] },
  { name: '断电摸黑', plain: '拉下电闸箱熄灭楼里的一片区域，守卫会提着手电赶来检查被拉下的闸箱', desc: '写清熄灭的范围与守卫赶来的触发点，扩写不写守卫的装备', group: 'mechanic', requires: [], bans: [] },

  // 建造 8
  { name: '铺路卡点', plain: '在敌人必经的路口摆栅栏做卡点，路径被全部封死会让敌人转去拆栏', desc: '写清栅栏的封路判定与敌人改道的条件，扩写不写敌人种类', group: 'mechanic', requires: [], bans: [] },
  { name: '布线连电', plain: '拖着电线把发电机连到各座防御炮塔，线路被切断的那一段炮塔会停转', desc: '写清线路的连通判定与被切断后的恢复方式，扩写不写炮塔外形', group: 'mechanic', requires: [], bans: [] },
  { name: '垒沙袋掩体', plain: '从背包取出沙袋垒成挡弹掩体，沙袋存量有上限且会被炮火削掉一层', desc: '写清沙袋存量与被削掉的判定，扩写不写炮火来源', group: 'mechanic', requires: [], bans: [] },
  { name: '搭桥铺板', plain: '把背包里的木板一块块拼成桥跨过缺口，板数受限且踩过的板会塌陷下去', desc: '写清木板的存量与塌落的判定，扩写不写缺口下方', group: 'mechanic', requires: [], bans: [] },
  { name: '拆墙回收', plain: '拆除废弃建筑的墙体回收砖料与木梁，读条期间墙体对敌人的攻击不设防', desc: '写清读条的起止与回收的材料去向，扩写不写建筑历史', group: 'mechanic', requires: [], bans: [] },
  { name: '埋设触发链', plain: '在地砖下埋设各个机关并用引线连成触发链，一环失灵则整条链哑火', desc: '写清触发链的连接判定与失灵的传播方式，扩写不写机关外观', group: 'mechanic', requires: [], bans: [] },
  { name: '货架拼箱', plain: '把形状各异的货箱按轮廓塞进货架的格子里，拼不满的缝隙会占掉货位', desc: '写清格子的拼合判定与缝隙的计量，扩写不写货物内容', group: 'mechanic', requires: [], bans: [] },
  { name: '沙石筑坝', plain: '往河道里倒入成车的沙石垒起拦水坝，水位漫过坝顶会冲垮一段坝体', desc: '写清坝段的承重判定与冲垮的范围，扩写不写水域', group: 'mechanic', requires: [], bans: [] },

  // 经营 8
  { name: '摆摊定价', plain: '在集市的摊位上摆货定价，客人看价签决定买不买且行情偏离会冷场', desc: '写清价签与行情的比较判定，扩写不写客人身份', group: 'mechanic', requires: [], bans: [] },
  { name: '账本对账', plain: '翻开账本逐笔核对一天的收支，对不上时要回溯出错的那一笔账目并修订', desc: '写清账目对不上的判定与回溯的范围，扩写不写数额', group: 'mechanic', requires: [], bans: ['twist/读数隐藏'] },
  { name: '排班补缺', plain: '把店员排进班表去补各个档口的缺口，缺人的档口会流失上门的客人', desc: '写清班表的冲突判定与流失的触发点，扩写不写店面类型', group: 'mechanic', requires: [], bans: [] },
  { name: '回落囤货', plain: '趁行情回落时进货囤进自家仓库，仓位占满后无法继续进货且货会积压', desc: '写清行情回落的判定与仓位的上限，扩写不写货品种类', group: 'mechanic', requires: [], bans: [] },
  { name: '抽成记账', plain: '每单收取一笔抽成记入账本，抽成提价后商贩会转投别家摊位且货源断档', desc: '写清抽成与商贩去留的关系，扩写不写商贩背景', group: 'mechanic', requires: [], bans: [] },
  { name: '调线排工位', plain: '调整传送带上各个工位的排列顺序，一个工位卡住会堵住后面整条线', desc: '写清工位的排列判定与堵塞的传播，扩写不写产品', group: 'mechanic', requires: [], bans: [] },
  { name: '拍卖举牌', plain: '在拍卖台举牌加价且加价会暴露自己的预算，赢下的拍品要当场付款', desc: '写清加价的判定与预算暴露的方式，扩写不写拍品', group: 'mechanic', requires: [], bans: [] },
  { name: '铺位收租', plain: '把商场里的铺位租给商户收租，商户租期到点会搬走且空置的铺位不产出', desc: '写清租期的到点判定与空置的计量，扩写不写商户', group: 'mechanic', requires: [], bans: [] },

  // 调查 8
  { name: '翻柜找证物', plain: '在现场翻抽屉与柜门找证物，每处搜查一遍后会留下痕迹且无法重搜', desc: '写清搜查的判定与痕迹的作用，扩写不写案情', group: 'mechanic', requires: [], bans: [] },
  { name: '软木板连线', plain: '把一张张证物钉在软木板上用红线连起关联，连错的线会污染后续的推断', desc: '写清连线的判定与污染的传播，扩写不写案情', group: 'mechanic', requires: [], bans: [] },
  { name: '逐条质证', plain: '向证人逐条出示证物质证，抓到前后矛盾可追问且追问失手证人会闭口', desc: '写清矛盾的判定与证人闭口的条件，扩写不写证人性格', group: 'mechanic', requires: [], bans: [] },
  { name: '粉刷显指纹', plain: '用粉刷在杯壁上显出指纹后与档案卡逐格比对，刷粉用力不当会糊掉纹路', desc: '写清显纹的判定与糊掉的条件，扩写不写人物', group: 'mechanic', requires: [], bans: [] },
  { name: '耳机监听', plain: '戴上耳机调节频段偷听隔壁的对话，调频的同时会漏掉当前这段对话', desc: '写清频段的判定与漏听的条件，扩写不写对话内容', group: 'mechanic', requires: [], bans: [] },
  { name: '循脚印追查', plain: '沿着泥地里的一串脚印追查去向，脚印被雨冲淡后要凭断点推测下一步的方向', desc: '写清脚印的淡化判定与断点的推测方式，扩写不写追查对象', group: 'mechanic', requires: [], bans: [] },
  { name: '时间轴对证词', plain: '把证词按时刻排上时间轴找矛盾，排错位置会让后面的矛盾全对不上', desc: '写清时刻的排布判定与矛盾的传播，扩写不写案件细节', group: 'mechanic', requires: [], bans: [] },
  { name: '紫外灯扫墙', plain: '举着紫外灯扫过墙面显出隐藏的字迹，灯电量有限且显影要读条且读条时灯不能挪开', desc: '写清灯电量与读条的关系，扩写不写字迹内容', group: 'mechanic', requires: [], bans: [] },

  // 社交 8
  { name: '摊前压价', plain: '在摊前与摊主你来我往压价，每轮出价耗掉耐心条且见底会收摊走人', desc: '写清耐心条的消耗与收摊的判定，扩写不写货品', group: 'mechanic', requires: [], bans: [] },
  { name: '递话传话', plain: '把口信递给队伍里的下一个人，每经一手口信会被改掉一个词语或语气', desc: '写清改词的判定与传递的链路，扩写不写口信内容', group: 'mechanic', requires: [], bans: [] },
  { name: '送礼结盟', plain: '到访派系据点挑选礼物送给头领换取交情，送错口味会扣掉交情条上的刻度', desc: '写清口味的判定与交情的扣减，扩写不写派系背景', group: 'mechanic', requires: [], bans: [] },
  { name: '登台演讲', plain: '站上台子对着人群喊话且每句话选一个立场，立场自相矛盾会掉信任', desc: '写清立场的矛盾判定与信任的计量，扩写不写听众', group: 'mechanic', requires: [], bans: [] },
  { name: '赌桌诈唬', plain: '盯着对手的表情决定加注或弃牌，诈唬被识破会赔掉桌面上的全部筹码', desc: '写清识破的判定与筹码的流向，扩写不写牌种', group: 'mechanic', requires: [], bans: [] },
  { name: '居中调解', plain: '坐在两方当事人中间听完陈述后给出裁断，偏向其中一方会让另一方记仇', desc: '写清偏向的判定与记仇的后果，扩写不写纠纷起因', group: 'mechanic', requires: [], bans: [] },
  { name: '请酒套话', plain: '在酒馆请对方喝酒换消息且每杯酒换一句话，喝醉后话里会掺进误导', desc: '写清醉酒的判定与误导的混入，扩写不写酒馆', group: 'mechanic', requires: [], bans: [] },
  { name: '插队搭话', plain: '在排队的人群里找准空当插进对话，时机不对会被后面的人轰出队列', desc: '写清空当的判定与被轰出的代价，扩写不写队伍成因', group: 'mechanic', requires: [], bans: [] },

  // 驾驶 8
  { name: '手刹漂移', plain: '入弯拉起手刹让车尾甩出去过弯且出弯全靠车头指向，抓地力被牺牲', desc: '写清手刹的触发与抓地力的牵制，扩写不写赛道', group: 'mechanic', requires: [], bans: ['twist/松手推进', 'twist/脚下生根'] },
  { name: '看转速换挡', plain: '盯着转速表在红线前拨动换挡拨片，换挡时机决定出弯时的加速段落', desc: '写清红线的判定与换挡的延迟，扩写不写车型', group: 'mechanic', requires: [], bans: [] },
  { name: '氮气喷射', plain: '踩下氮气键喷出一段推力，氮气罐靠直线行驶回充且弯道里喷射会失控', desc: '写清推力的起止与回充的条件，扩写不写车型', group: 'mechanic', requires: [], bans: [] },
  { name: '压弯心走线', plain: '贴着弯道的弯心走内线，压上路缘石时车速会被拖掉一截并偏出线路', desc: '写清内线的判定与路缘石的惩罚，扩写不写赛道', group: 'mechanic', requires: [], bans: [] },
  { name: '咬尾流提速', plain: '贴在前车尾部借尾流提速，借尾流期间前车一旦急刹会让你追尾并掉出尾流区', desc: '写清尾流的范围与追尾的判定，扩写不写赛道', group: 'mechanic', requires: [], bans: [] },
  { name: '车位倒库', plain: '倒车对准地上的车位线入库且方向盘回位有延迟，蹭线会被判定员扣分', desc: '写清车位线的判定与蹭线的惩罚，扩写不写车辆', group: 'mechanic', requires: [], bans: [] },
  { name: '舵手靠岸', plain: '控制舵轮与油门让船贴上码头的泊位，水流会推着船偏离航线并要调整', desc: '写清靠岸的判定与偏航的计量，扩写不写码头外观', group: 'mechanic', requires: [], bans: [] },
  { name: '配平保平飞', plain: '推拉操纵杆保持机头水平，失速警报响起时要压杆俯冲换回丢失的速度', desc: '写清机头的判定与失速的触发，扩写不写机型', group: 'mechanic', requires: [], bans: [] },

  // 演奏 8
  { name: '节拍落键', plain: '音符落到判定线的瞬间按下对应的键，漏拍会让连击条断掉且分数停涨', desc: '写清判定线的档位与断连的条件，扩写不写曲目', group: 'mechanic', requires: [], bans: ['twist/松手推进'] },
  { name: '拖尾按住', plain: '按住拖尾音条直到尾端离开判定线，中途松手会断音且判定看尾端位置', desc: '写清尾端的判定与断音的惩罚，扩写不写曲目', group: 'mechanic', requires: [], bans: [] },
  { name: '和弦拼按', plain: '同时按下数个琴键拼成一个和弦，漏按一个键整个和弦会失声且连击断开', desc: '写清和弦的拼合判定与失声的范围，扩写不写乐器', group: 'mechanic', requires: [], bans: [] },
  { name: '即兴接句', plain: '在伴奏循环的空档里挑音阶内的音接句，音偏出调式会扣和谐值且打断伴奏', desc: '写清调式的判定与和谐值的扣减，扩写不写曲风', group: 'mechanic', requires: [], bans: [] },
  { name: '踩点出招', plain: '跟着节拍器的点位走位与出招，动作落在拍点上方可生效且错拍作废', desc: '写清拍点的判定与无效动作的结果，扩写不写角色', group: 'mechanic', requires: [], bans: ['twist/松手推进'] },
  { name: '合奏对拍', plain: '与同伴的声部对拍且同伴的拍子会漂移，要靠耳朵听出来逐拍调整节奏', desc: '写清漂移的判定与调整的方式，扩写不写同伴性格', group: 'mechanic', requires: [], bans: [] },
  { name: '拧弦调音', plain: '拧动吉他的弦钮把琴弦的音调到目标音，拧过头会绷断琴弦并要换弦', desc: '写清目标音的判定与断弦的惩罚，扩写不写乐器', group: 'mechanic', requires: [], bans: [] },
  { name: '鼓面打节奏', plain: '双手对应各自的鼓面打出指定的节奏型，手位交错会打乱后续整段节奏', desc: '写清节奏型的判定与手位交错的结果，扩写不写鼓型', group: 'mechanic', requires: [], bans: [] },

  // 照料 8
  { name: '食盆喂养', plain: '往食盆里倒食物喂养饿着的宠物，食盆溢出会撑伤宠物的肠胃且食物洒出', desc: '写清食盆的容量判定与撑伤的后果，扩写不写宠物种类', group: 'mechanic', requires: [], bans: [] },
  { name: '浇灌作物', plain: '给田里的作物浇水并施肥，水分超出土壤容量会让根部烂掉且作物停滞发育', desc: '写清土壤容量的判定与烂根的后果，扩写不写作物', group: 'mechanic', requires: [], bans: [] },
  { name: '孵蛋控温', plain: '转动旋钮控制孵化箱里的温度，温度跑出目标区间会损伤蛋壳并拖延孵化', desc: '写清温度区间的判定与损伤的累积，扩写不写蛋的种类', group: 'mechanic', requires: [], bans: [] },
  { name: '包扎换药', plain: '给伤员的伤口包扎并按时换药，换药前要等清创读条走完并擦干伤口', desc: '写清换药的时点判定与清创读条的代价，扩写不写伤情', group: 'mechanic', requires: [], bans: [] },
  { name: '拍背哄睡', plain: '轻拍幼崽的后背哄它入睡，拍打节奏要跟着幼崽的呼吸起伏变化并逐次调整', desc: '写清节奏的判定与失准的后果，扩写不写幼崽种类', group: 'mechanic', requires: [], bans: [] },
  { name: '梳毛清洁', plain: '用梳子顺着毛向梳理宠物，逆着毛向梳会让宠物炸毛躲开你的手并跳下台面', desc: '写清毛向的判定与躲开的条件，扩写不写宠物', group: 'mechanic', requires: [], bans: [] },
  { name: '牧羊赶圈', plain: '走位绕着羊群把羊赶进圈里，贴着羊群的位置会让羊炸群并往各处散开', desc: '写清走位的判定与炸群的范围，扩写不写牧场', group: 'mechanic', requires: [], bans: [] },
  { name: '守夜添火', plain: '夜里守着营地的火堆往里添柴，火堆熄灭时篝火旁的伙伴会受冻掉体温', desc: '写清添柴的判定与受冻的触发，扩写不写营地', group: 'mechanic', requires: [], bans: [] },
];
