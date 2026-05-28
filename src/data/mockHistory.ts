import { HistoryItem } from '../types'

function getRelativeDate(daysAgo: number, hours: number, minutes: number): string {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(hours, minutes, 0, 0)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const h = String(hours).padStart(2, '0')
  const m = String(minutes).padStart(2, '0')
  return `${month}-${day} ${h}:${m}`
}

export const MOCK_HISTORY: HistoryItem[] = [
  {
    id: 1716345600000,
    productName: '无线蓝牙耳机 Pro Max',
    title: '【年度爆款】无线蓝牙耳机 Pro Max | 40dB深度降噪 30小时续航 通勤必备神器',
    sellingCopy: '40dB主动降噪，地铁公交秒变私人音乐厅\n蓝牙5.3低延迟，游戏追剧音画同步\n30小时超长续航，一周一充无压力\nIPX5防水，运动出汗也不怕',
    shortPromo: '降噪耳机卷王来了！40dB深度降噪+30h续航，通勤党必入，限时直降100元！',
    detailDesc: '还在被地铁噪音折磨？这款无线蓝牙耳机 Pro Max 采用全新混合主动降噪技术，40dB深度降噪让你瞬间进入安静世界。搭载蓝牙5.3芯片，延迟低至38ms，游戏追剧音画完美同步。30小时超长续航，充电10分钟听歌3小时，彻底告别电量焦虑。IPX5级防水，运动出汗、雨天通勤都不用担心。人体工学设计，久戴不痛，附赠3种尺寸耳帽，总有一款适合你。',
    createdAt: getRelativeDate(0, 14, 30),
  },
  {
    id: 1716259200000,
    productName: '便携保温咖啡杯 480ml',
    title: '咖啡控必入！便携保温咖啡杯 480ml | 12小时保温 316不锈钢 防漏设计',
    sellingCopy: '316食品级不锈钢，健康安全无异味\n12小时保温保冷，四季都能喝到适口温度\n一键开盖防漏设计，通勤包里放心放\n480ml大容量，满足一天饮水需求',
    shortPromo: '打工人咖啡杯天花板！12h保温+防漏设计，装热美式到下午还是烫的，限时买一送一！',
    detailDesc: '每天早上带杯咖啡去公司，到公司就凉了？这款便携保温咖啡杯采用316食品级不锈钢内胆，真空隔热技术实现12小时保温保冷。早上装的热美式，下午还是温热的。一键开盖设计，单手操作超方便，密封防漏放包里完全不担心。480ml黄金容量，刚好满足一天饮水需求。磨砂质感外壳，高级感满满，办公室里最有品味的咖啡杯。',
    createdAt: getRelativeDate(0, 9, 15),
  },
  {
    id: 1716172800000,
    productName: '云朵衣橱 夏季轻薄防晒衣',
    title: '防晒天花板！云朵衣橱轻薄防晒衣 | UPF50+ 冰丝凉感 通勤户外都能穿',
    sellingCopy: 'UPF50+专业防晒，紫外线阻隔率>99%\n冰丝凉感面料，穿上体感直降3℃\n轻薄透气不闷汗，夏天也能清爽出门\n浅蓝色百搭，通勤约会一件搞定',
    shortPromo: '姐妹们冲！这件防晒衣UPF50+还冰冰凉凉的，穿上就不想脱，限时8折手慢无！',
    detailDesc: '夏天最怕的就是晒黑晒老，这款云朵衣橱轻薄防晒衣采用UPF50+专业防晒面料，紫外线阻隔率超过99%，比涂防晒霜还靠谱。冰丝凉感科技面料，穿上瞬间体感降温3℃，轻薄透气不闷汗。浅蓝色清新百搭，通勤、逛街、户外运动都能穿，一件顶三件。收腰设计显瘦不臃肿，告别传统防晒衣的"大妈感"。可收纳成巴掌大小，出门携带超方便。',
    createdAt: getRelativeDate(1, 16, 45),
  },
  {
    id: 1716086400000,
    productName: '云感人体工学椅',
    title: '久坐党福音！云感人体工学椅 | 全网透气 自适应腰靠 12档调节',
    sellingCopy: '自适应动态腰靠，久坐腰不酸\n全网透气设计，夏天坐着也清爽\n12档高度角度调节，155-190cm都能坐\n5年质保，用坏直接换新',
    shortPromo: '打工人的腰有救了！这把人体工学椅自适应腰靠+全网透气，坐8小时也不累，5年质保！',
    detailDesc: '每天坐8小时腰酸背痛？你需要一把真正的人体工学椅。云感人体工学椅采用自适应动态腰靠技术，无论你什么坐姿都能完美贴合腰椎曲线，久坐不累。全网透气设计，高弹力网布支撑，夏天坐着也清爽不闷热。12档高度角度调节，从155cm到190cm都能找到最舒适的坐姿。4D扶手可前后左右上下调节，配合升降头枕，给你全方位的支撑。五星脚架承重150kg，静音滑轮不伤地板。',
    createdAt: getRelativeDate(3, 11, 20),
  },
  {
    id: 1716000000000,
    productName: '小佩智能宠物喂食器',
    title: '铲屎官必备！小佩智能宠物喂食器 | 定时定量 APP远程 5L大容量',
    sellingCopy: 'APP远程操控，出差也能按时喂粮\n定时定量科学喂养，告别暴饮暴食\n5L大容量，成年猫可吃15天\n不锈钢食盆，易清洗不黑下巴',
    shortPromo: '养宠神器！出差再也不担心毛孩子饿肚子，APP远程喂粮+定时定量，5L大容量够吃15天！',
    detailDesc: '出差旅游最担心的就是家里毛孩子没人喂？小佩智能宠物喂食器帮你解决！连接手机APP，随时随地远程操控喂粮，还能设置定时定量计划，科学喂养告别暴饮暴食。5L大容量粮桶，成年猫咪可连续进食15天，短途出差完全够用。不锈钢食盆设计，不藏污纳垢易清洗，有效预防猫咪黑下巴。缺粮提醒、进食记录、语音呼唤，让你出门在外也能安心。',
    createdAt: getRelativeDate(5, 20, 0),
  },
]
