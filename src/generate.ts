import { FormData, GeneratedContent, Style } from './types'

export const STYLE_CONFIG: Record<Style, { label: string; desc: string; color: string; bg: string; border: string }> = {
  '专业简洁': {
    label: '专业简洁',
    desc: '理性客观，突出参数与功能',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
  },
  '活泼种草': {
    label: '活泼种草',
    desc: '亲切热情，带emoji与互动感',
    color: 'text-pink-600',
    bg: 'bg-pink-50',
    border: 'border-pink-200',
  },
  '高端质感': {
    label: '高端质感',
    desc: '优雅克制，强调品质与格调',
    color: 'text-purple-600',
    bg: 'bg-purple-50',
    border: 'border-purple-200',
  },
  '促销转化': {
    label: '促销转化',
    desc: '制造紧迫感，突出优惠与利益',
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
  },
}

export function formatNow(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
}

export function generateContent(data: FormData, seed: number): GeneratedContent {
  const { productName, category, price, sellingPoints, targetAudience, usageScenario, promotion, style, brand, material, size, color } = data
  const points = sellingPoints.split(/\n|，|,/).filter(Boolean).map(s => s.trim())
  const firstPoint = points[0] || '品质优选'
  const audience = targetAudience || '广大消费者'
  const scenario = usageScenario || '日常使用'
  const promo = promotion || '限时优惠'
  const brandPrefix = brand ? brand + ' ' : ''
  const specs = [material, size, color].filter(Boolean).join('；')

  const titles: Record<Style, string[]> = {
    '专业简洁': [
      `${brandPrefix}${productName}｜${category}专业之选｜${firstPoint}`,
      `${brandPrefix}${productName} ${category}｜${firstPoint} 品质保障`,
      `${category}推荐：${brandPrefix}${productName}，${firstPoint}`,
    ],
    '活泼种草': [
      `姐妹们！这个${brandPrefix}${productName}真的绝了✨${firstPoint}～`,
      `挖到宝了🎁${brandPrefix}${productName}｜${audience}闭眼入！`,
      `${scenario}必备！${brandPrefix}${productName}让我真香了💖`,
    ],
    '高端质感': [
      `${brandPrefix}${productName}｜臻选${category}，私享${firstPoint}`,
      `典藏级${category}：${brandPrefix}${productName}，${firstPoint}`,
      `${brandPrefix}${productName} · 为${audience}量身打造的${category}`,
    ],
    '促销转化': [
      `🔥${brandPrefix}${productName}特价｜${promo}，手慢无！`,
      `最后疯抢！${brandPrefix}${productName} ${promo}，${firstPoint}`,
      `${brandPrefix}${productName}限时抢｜${price ? price + '到手' : '白菜价'}！${promo}`,
    ],
  }

  const sellingCopies: Record<Style, string[]> = {
    '专业简洁': [
      `${brandPrefix}${productName}专为${audience}设计，${points.join('；')}。${specs ? '规格：' + specs + '。' : ''}在${scenario}中表现优异，是${category}类别的可靠之选。`,
      `核心优势：${points.join('，')}。${brandPrefix}${productName}经过精心打磨，满足${audience}对${category}的专业需求。`,
    ],
    '活泼种草': [
      `天啊！这个${brandPrefix}${productName}也太好用了吧～${points.join('，')}，完全就是为${audience}量身定制的！${scenario}用它真的幸福感爆棚✨`,
      `亲测好用！${brandPrefix}${productName}真的是我近期最爱💕${points[0] || ''}${points[1] ? '，' + points[1] : ''}，${audience}一定要试试！`,
    ],
    '高端质感': [
      `${brandPrefix}${productName}以匠心工艺诠释${category}之美。${points.join('，')}，每一处细节皆为${audience}的${scenario}体验而设。`,
      `臻选材质，精工细作。${brandPrefix}${productName}不止于${category}，更是一种生活态度——${points[0] || ''}${points[1] ? '，' + points[1] : ''}，为懂得欣赏的你而生。`,
    ],
    '促销转化': [
      `${brandPrefix}${productName} ${promo}！${points.join('，')}。${audience}都在抢，${scenario}别将就，现在入手最划算！`,
      `倒计时！${brandPrefix}${productName} ${promo}，${price ? '仅需' + price : '超值低价'}！${points[0] || ''}，库存有限，立即下单！`,
    ],
  }

  const shortPromos: Record<Style, string[]> = {
    '专业简洁': [
      `${brandPrefix}${productName}｜${firstPoint}｜${promo}`,
      `${category}优选：${brandPrefix}${productName}，${promo}进行中`,
    ],
    '活泼种草': [
      `${brandPrefix}${productName}太香了！${promo}快冲🛒`,
      `挖到宝✨${brandPrefix}${productName} ${promo}！`,
    ],
    '高端质感': [
      `${brandPrefix}${productName}｜${promo}，限量臻享`,
      `私享礼遇：${brandPrefix}${productName} ${promo}`,
    ],
    '促销转化': [
      `🔥${promo}！${brandPrefix}${productName} ${price ? price + '抢' : '低价抢'}！`,
      `最后机会！${brandPrefix}${productName} ${promo}⏰`,
    ],
  }

  const detailDescs: Record<Style, string[]> = {
    '专业简洁': [
      `【产品名称】${brandPrefix}${productName}\n【所属类目】${category}${specs ? '\n【产品规格】' + specs : ''}\n【核心卖点】\n${points.map((p) => '· ' + p).join('\n')}\n\n【适用人群】${audience}\n【使用场景】${scenario}\n【活动信息】${promo}\n\n选择${brandPrefix}${productName}，选择专业与品质。`,
    ],
    '活泼种草': [
      `姐妹们看过来！今天给大家安利这款超赞的${brandPrefix}${productName}🎉\n${specs ? '\n📋规格：' + specs + '\n' : ''}\n✨为什么推荐？\n${points.map((p) => '✅ ' + p).join('\n')}\n\n💕适合谁用？\n${audience}都超爱！\n\n📍什么时候用？\n${scenario}简直绝配～\n\n🎁现在还有${promo}哦，快戳下方链接入手吧！`,
    ],
    '高端质感': [
      `${brandPrefix}${productName}\n以不凡，致生活\n${specs ? '\n【产品规格】' + specs : ''}\n\n【产品亮点】\n${points.map((p) => '· ' + p).join('\n')}\n\n【为${audience}设计】\n在${scenario}中，演绎从容优雅。\n\n【专属礼遇】\n${promo}，限时臻享。`,
    ],
    '促销转化': [
      `⚡️${brandPrefix}${productName} ${promo}⚡️\n\n🔥必买理由：\n${points.map((p) => '✓ ' + p).join('\n')}\n\n💰${price ? '到手价：' + price : '限时低价'}${specs ? '\n📋' + specs : ''}\n👥${audience}都在抢\n📍${scenario}必备\n\n⏰优惠不等人，点击立即抢购！`,
    ],
  }

  const pick = <T, >(arr: T[]) => arr[seed % arr.length]

  return {
    title: pick(titles[style]),
    sellingCopy: pick(sellingCopies[style]),
    shortPromo: pick(shortPromos[style]),
    detailDesc: pick(detailDescs[style]),
  }
}
