const API_URL = 'https://api.siliconflow.cn/v1/images/generations'
const API_KEY = import.meta.env.VITE_SILICONFLOW_API_KEY || ''
const MODEL = 'Qwen/Qwen-Image'

// 短 prompt 自动增强映射
const PROMPT_ENHANCERS: Record<string, string> = {
  '未来城市': 'futuristic city, cyberpunk style, cinematic lighting, ultra detailed, high quality, sci-fi atmosphere',
  '赛博朋克': 'cyberpunk aesthetic, neon lights, dark futuristic city, rain-soaked streets, holographic displays, ultra detailed',
  '山水画': 'traditional Chinese landscape painting, misty mountains, flowing rivers, ink wash style, serene atmosphere, masterpiece',
  '星空': 'starry night sky, cosmic nebula, brilliant stars, deep space, astrophotography style, ultra high detail',
  '古风美女': 'ancient Chinese beauty, traditional hanfu costume, elegant pose, soft lighting, painterly style, ethereal',
  '机械战士': 'mechanical warrior, futuristic armor, glowing energy core, battle-ready stance, sci-fi concept art, ultra detailed',
  '海底世界': 'underwater world, coral reef, tropical fish, crystal clear water, sunlight rays, vibrant colors, 8k quality',
  '樱花': 'cherry blossoms, spring scene, pink petals falling, soft sunlight, dreamy atmosphere, Japanese aesthetic',
  '龙': 'Chinese dragon, majestic, flowing through clouds, traditional art style, golden scales, powerful and graceful',
  '魔法森林': 'enchanted forest, magical glowing mushrooms, fireflies, mystical atmosphere, fantasy art, ultra detailed',
}

export interface TextToImageResult {
  imageUrl: string
  enhancedPrompt: string
}

function enhancePrompt(prompt: string): string {
  const trimmed = prompt.trim()

  // 检查是否有完全匹配的增强
  if (PROMPT_ENHANCERS[trimmed]) {
    return PROMPT_ENHANCERS[trimmed]
  }

  // 如果 prompt 较短（少于 15 个字符），自动增强
  if (trimmed.length < 15) {
    return `${trimmed}, high quality, ultra detailed, professional photography, 8k resolution, masterpiece`
  }

  return trimmed
}

export async function generateImage(prompt: string): Promise<TextToImageResult> {
  if (!API_KEY) {
    throw new Error('未配置 SiliconFlow API Key，请在 .env 文件中设置 VITE_SILICONFLOW_API_KEY')
  }

  if (!prompt.trim()) {
    throw new Error('请输入图片描述')
  }

  const enhancedPrompt = enhancePrompt(prompt)

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      prompt: enhancedPrompt,
    }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => null)
    const errorMsg = errorData?.message || errorData?.error || response.statusText
    throw new Error(`API 请求失败 (HTTP ${response.status}): ${errorMsg}`)
  }

  const data = await response.json()

  // SiliconFlow 返回格式: { images: [{ url: "..." }] }
  const imageUrl = data.images?.[0]?.url || data.data?.[0]?.url

  if (!imageUrl) {
    throw new Error('API 返回数据异常，未获取到图片 URL')
  }

  return {
    imageUrl,
    enhancedPrompt,
  }
}
