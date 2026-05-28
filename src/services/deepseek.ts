import { FormData } from '../types'

const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions'
const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY || ''

export type DouyinCopyStyle =
  | '带货话术'
  | '种草安利'
  | '直播脚本'
  | '短视频文案'
  | '商品详情'

export const DOUYIN_STYLE_CONFIG: Record<DouyinCopyStyle, { label: string; desc: string; color: string; bg: string; border: string; emoji: string }> = {
  '带货话术': {
    label: '带货话术',
    desc: '主播口吻，制造紧迫感，引导下单',
    color: 'text-red-600',
    bg: 'bg-red-50',
    border: 'border-red-200',
    emoji: '🔥',
  },
  '种草安利': {
    label: '种草安利',
    desc: '真实体验分享，闺蜜推荐感',
    color: 'text-pink-600',
    bg: 'bg-pink-50',
    border: 'border-pink-200',
    emoji: '💕',
  },
  '直播脚本': {
    label: '直播脚本',
    desc: '直播间完整话术流程，含互动引导',
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    emoji: '🎙️',
  },
  '短视频文案': {
    label: '短视频文案',
    desc: '15-60秒短视频脚本，节奏紧凑',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    emoji: '📱',
  },
  '商品详情': {
    label: '商品详情',
    desc: '商品页详细描述，突出卖点与规格',
    color: 'text-purple-600',
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    emoji: '📋',
  },
}

function buildPrompt(data: FormData, style: DouyinCopyStyle): string {
  const points = data.sellingPoints.split(/\n|，|,/).filter(Boolean).map(s => s.trim())
  const specs = [data.material, data.size, data.color].filter(Boolean).join('；')

  const styleInstructions: Record<DouyinCopyStyle, string> = {
    '带货话术': `你是一位顶级抖音带货主播，擅长用极具感染力的话术促成下单。请为该商品生成带货话术，要求：
1. 开头用吸引眼球的hook（3-5秒抓住注意力）
2. 痛点引入，引发共鸣
3. 产品卖点逐一展示，配合使用场景描述
4. 价格锚点对比，突出性价比
5. 限时限量紧迫感话术
6. 引导下单的收尾话术
输出格式：直接输出话术文本，用分段和emoji增强可读性。控制在300-500字。`,

    '种草安利': `你是一位抖音种草达人，粉丝百万，擅长用真实感的分享打动人心。请为该商品生成种草文案，要求：
1. 用第一人称"我"的真实体验口吻
2. 开头设置悬念或抛出问题
3. 自然地引出产品，不生硬
4. 详细描述使用感受和效果
5. 点出适合人群
6. 结尾引导互动（点赞、收藏、评论）
输出格式：直接输出种草文案，适当使用emoji，语气亲切自然。控制在200-400字。`,

    '直播脚本': `你是一位抖音直播运营专家，精通直播间话术设计。请为该商品生成完整的直播脚本，要求包含以下环节：
1. 【预热引流】开场吸引观众停留
2. 【产品介绍】详细讲解商品特点和优势
3. 【互动环节】引导观众评论、点赞、关注
4. 【痛点放大】描述没有这个产品的困扰
5. 【解决方案】展示产品如何解决问题
6. 【逼单话术】价格优惠+限时限量+赠品策略
7. 【促成下单】引导点击购物车
每个环节标注时间建议和语气提示。控制在400-600字。`,

    '短视频文案': `你是一位抖音短视频编导，精通爆款视频脚本创作。请为该商品生成一个15-60秒的短视频文案脚本，要求：
1. 前3秒hook：用悬念/反问/冲突抓住眼球
2. 中间内容：快速展示产品亮点和使用效果
3. 结尾：引导互动或转化
4. 标注画面建议（如[画面：xxx]）
5. 标注BGM风格建议
6. 提供3个备选视频标题（带话题标签）
输出格式：分镜脚本格式，画面+旁白+字幕配合。控制在200-400字。`,

    '商品详情': `你是一位电商文案专家，擅长撰写高转化率的商品详情页文案。请为该商品生成详情页文案，要求：
1. 商品标题（含品牌+核心卖点+类目，30字内）
2. 副标题/广告语（一句话打动消费者）
3. 核心卖点（3-5个，每个配一句话描述）
4. 产品参数/规格
5. 使用场景描述（2-3个场景）
6. 适用人群
7. 售后保障说明
输出格式：结构化排版，用【】标注各板块标题。控制在400-600字。`,
  }

  return `请为以下抖音电商商品生成「${style}」类型的文案：

【商品信息】
- 商品名称：${data.productName}
- 商品类目：${data.category}
- 商品价格：${data.price || '未设置'}
- 核心卖点：${points.join('、')}
- 目标人群：${data.targetAudience || '广大消费者'}
- 使用场景：${data.usageScenario || '日常使用'}
- 促销信息：${data.promotion || '无'}
${data.brand ? `- 品牌：${data.brand}` : ''}
${specs ? `- 产品规格：${specs}` : ''}

【生成要求】
${styleInstructions[style]}

请直接输出文案内容，不要输出额外的解释说明。文案要符合抖音平台的调性和用户习惯。`
}

export interface AICopyResult {
  content: string
  style: DouyinCopyStyle
}

export interface DraftResult {
  title: string
  sellingCopy: string
  shortPromo: string
  detailDesc: string
}

function buildDraftPrompt(data: FormData): string {
  const points = data.sellingPoints.split(/\n|，|,/).filter(Boolean).map(s => s.trim())
  const specs = [data.material, data.size, data.color].filter(Boolean).join('；')

  return `请为以下电商商品生成完整的推广文案素材，包含4个部分。

【商品信息】
- 商品名称：${data.productName}
- 商品类目：${data.category}
- 商品价格：${data.price || '未设置'}
- 核心卖点：${points.join('、')}
- 目标人群：${data.targetAudience || '广大消费者'}
- 使用场景：${data.usageScenario || '日常使用'}
- 促销信息：${data.promotion || '无'}
- 文案风格：${data.style}
${data.brand ? `- 品牌：${data.brand}` : ''}
${specs ? `- 产品规格：${specs}` : ''}

【生成要求】
请生成以下4个部分，严格按JSON格式返回：

1. **title**（推荐商品标题）：30字以内，包含品牌+核心卖点+类目，适合电商平台搜索展示
2. **sellingCopy**（核心卖点文案）：100-200字，突出产品核心优势，打动目标消费者
3. **shortPromo**（短促销文案）：30字以内，适合Banner、短信等场景，有行动号召力
4. **detailDesc**（详情页介绍文案）：300-500字，结构化排版，包含产品亮点、适用人群、使用场景等

文案风格要求：${data.style === '专业简洁' ? '理性客观，突出参数与功能' : data.style === '活泼种草' ? '亲切热情，带emoji与互动感' : data.style === '高端质感' ? '优雅克制，强调品质与格调' : '制造紧迫感，突出优惠与利益'}

请严格按以下JSON格式返回，不要包含任何其他文字：
{"title":"...","sellingCopy":"...","shortPromo":"...","detailDesc":"..."}`
}

export async function generateDraft(data: FormData): Promise<DraftResult> {
  const prompt = buildDraftPrompt(data)

  const response = await fetch(DEEPSEEK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'deepseek-v4-pro',
      messages: [
        {
          role: 'system',
          content: '你是一位资深的电商文案专家，精通各类电商平台的商品文案撰写。你的文案要有感染力和转化力，能够打动目标消费者。请严格按要求的JSON格式返回结果。',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      thinking: { type: 'enabled' },
      reasoning_effort: 'high',
      stream: false,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text().catch(() => '')
    throw new Error(`API请求失败 (${response.status}): ${errorText || response.statusText}`)
  }

  const result = await response.json()
  const content = result.choices?.[0]?.message?.content

  if (!content) {
    throw new Error('API返回内容为空，请重试')
  }

  // Extract JSON from response (handle possible markdown code block wrapping)
  const jsonMatch = content.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('AI返回格式异常，请重试')
  }

  try {
    const parsed = JSON.parse(jsonMatch[0]) as DraftResult
    if (!parsed.title || !parsed.sellingCopy || !parsed.shortPromo || !parsed.detailDesc) {
      throw new Error('AI返回内容不完整')
    }
    return parsed
  } catch (e) {
    if (e instanceof SyntaxError) {
      throw new Error('AI返回格式解析失败，请重试')
    }
    throw e
  }
}

export async function generateAICopy(data: FormData, style: DouyinCopyStyle): Promise<string> {
  const prompt = buildPrompt(data, style)

  const response = await fetch(DEEPSEEK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'deepseek-v4-pro',
      messages: [
        {
          role: 'system',
          content: '你是一位资深的抖音电商文案专家，精通各类电商文案风格，能够根据商品信息生成高转化率的文案内容。你的文案要符合抖音平台的调性，语言生动有感染力，能够打动目标消费者。',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      thinking: { type: 'enabled' },
      reasoning_effort: 'high',
      stream: false,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text().catch(() => '')
    throw new Error(`API请求失败 (${response.status}): ${errorText || response.statusText}`)
  }

  const result = await response.json()
  const content = result.choices?.[0]?.message?.content

  if (!content) {
    throw new Error('API返回内容为空，请重试')
  }

  return content
}
