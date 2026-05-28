const API_URL = 'https://api.siliconflow.cn/v1/chat/completions'
const API_KEY = import.meta.env.VITE_SILICONFLOW_API_KEY || ''
const MODEL = 'Qwen/Qwen3-VL-8B-Instruct'

export interface ImageAnalysisResult {
  productName: string
  category: string
  sellingPoints: string[]
  targetAudience: string
  keywords: string[]
  shortCopy: string
}

export async function analyzeProductImage(base64Image: string): Promise<ImageAnalysisResult> {
  if (!API_KEY) {
    throw new Error('未配置 SiliconFlow API Key，请在 .env 文件中设置 VITE_SILICONFLOW_API_KEY')
  }

  // Ensure proper data URL format
  const imageUrl = base64Image.startsWith('data:') ? base64Image : `data:image/jpeg;base64,${base64Image}`

  const prompt = `你是一位资深的电商运营专家，精通抖音电商选品和商品文案。请仔细观察这张商品图片，分析并生成以下信息。

请严格按以下JSON格式返回，不要包含任何其他文字或markdown标记：
{
  "productName": "根据图片识别的商品名称（含品牌名，15字以内）",
  "category": "商品所属类目，如：女装、数码配件、美妆护肤、食品饮料、家居日用等（5字以内）",
  "sellingPoints": ["核心卖点1", "核心卖点2", "核心卖点3", "核心卖点4", "核心卖点5"],
  "targetAudience": "适合的目标消费人群描述（30字以内）",
  "keywords": ["关键词1", "关键词2", "关键词3", "关键词4", "关键词5"],
  "shortCopy": "适合抖音电商的种草短文案（50-80字，有感染力，可含emoji）"
}

要求：
- category 根据图片判断商品所属电商类目
- sellingPoints 根据图片中的商品外观、材质、设计等特征提取5个核心卖点
- keywords 包含商品类目词、属性词、场景词，适合抖音搜索优化
- shortCopy 语言活泼、有代入感，适合抖音直播间或短视频使用`

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: '你是一位资深的电商运营专家，擅长通过商品图片识别商品特征并生成电商文案。请严格按要求的JSON格式返回结果。',
        },
        {
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: imageUrl } },
            { type: 'text', text: prompt },
          ],
        },
      ],
      stream: false,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text().catch(() => '')
    throw new Error(`API请求失败 (HTTP ${response.status}): ${errorText || response.statusText}`)
  }

  const data = await response.json()
  const content = data.choices?.[0]?.message?.content

  if (!content) {
    throw new Error('API返回内容为空，请检查图片是否清晰后重试')
  }

  // Extract JSON from response (handle possible markdown code block wrapping)
  const jsonMatch = content.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error(`AI返回格式异常，未找到JSON数据。原始返回：${content.substring(0, 200)}`)
  }

  try {
    const parsed = JSON.parse(jsonMatch[0]) as ImageAnalysisResult
    const missing: string[] = []
    if (!parsed.productName) missing.push('商品名称')
    if (!parsed.category) missing.push('商品类目')
    if (!parsed.sellingPoints?.length) missing.push('核心卖点')
    if (!parsed.targetAudience) missing.push('适合人群')
    if (!parsed.keywords?.length) missing.push('关键词')
    if (!parsed.shortCopy) missing.push('短文案')
    if (missing.length > 0) {
      throw new Error(`AI返回内容不完整，缺少：${missing.join('、')}`)
    }
    return parsed
  } catch (e) {
    if (e instanceof SyntaxError) {
      throw new Error(`AI返回的JSON格式解析失败。原始内容：${jsonMatch[0].substring(0, 200)}`)
    }
    throw e
  }
}
