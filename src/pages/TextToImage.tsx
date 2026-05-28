import { useState } from 'react'
import { Image, Wand2, Loader2, Download, Copy, Check } from 'lucide-react'
import { generateImage } from '../services/textToImage'
import { useAppContext } from '../context'

export function TextToImage() {
  const { showErrorToast } = useAppContext()
  const [prompt, setPrompt] = useState('')
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [enhancedPrompt, setEnhancedPrompt] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      showErrorToast('请输入图片描述')
      return
    }

    setIsGenerating(true)
    setImageUrl(null)
    setEnhancedPrompt(null)

    try {
      const result = await generateImage(prompt)
      setImageUrl(result.imageUrl)
      setEnhancedPrompt(result.enhancedPrompt)
    } catch (err) {
      showErrorToast('生成失败，请稍后重试', handleGenerate)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleGenerate()
    }
  }

  const handleDownload = async () => {
    if (!imageUrl) return
    try {
      const response = await fetch(imageUrl)
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `ai-image-${Date.now()}.png`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch {
      window.open(imageUrl, '_blank')
    }
  }

  const handleCopyPrompt = () => {
    if (enhancedPrompt) {
      navigator.clipboard.writeText(enhancedPrompt)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 lg:py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
            <Image className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">AI 文生图</h1>
            <p className="text-sm text-gray-500">输入描述，AI 为你生成精美图片</p>
          </div>
        </div>
      </div>

      {/* Input Section */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 lg:p-6 mb-6 shadow-sm">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          图片描述
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="描述你想要的图片，例如：未来城市、山水画、星空下的城堡..."
          className="w-full h-32 px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none resize-none text-gray-800 placeholder-gray-400 transition-all"
          disabled={isGenerating}
        />

        {/* Quick Prompts */}
        <div className="mt-3 flex flex-wrap gap-2">
          {['未来城市', '山水画', '星空', '古风美女', '机械战士', '海底世界'].map((p) => (
            <button
              key={p}
              onClick={() => setPrompt(p)}
              className="px-3 py-1.5 text-xs bg-gray-50 hover:bg-indigo-50 text-gray-600 hover:text-indigo-600 rounded-lg transition-colors border border-gray-100 hover:border-indigo-200"
              disabled={isGenerating}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating || !prompt.trim()}
          className="mt-4 w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              生成中...
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" />
              生成图片
            </>
          )}
        </button>
      </div>

      {/* Loading State */}
      {isGenerating && (
        <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-6 shadow-sm">
          <div className="flex flex-col items-center justify-center">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-indigo-100 border-t-indigo-500 animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Image className="w-6 h-6 text-indigo-500" />
              </div>
            </div>
            <p className="mt-4 text-sm font-medium text-gray-600">AI 正在为你生成图片...</p>
            <p className="mt-1 text-xs text-gray-400">预计需要 10-30 秒</p>
          </div>
        </div>
      )}

      {/* Generated Image */}
      {imageUrl && !isGenerating && (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          {/* Image */}
          <div className="relative group">
            <img
              src={imageUrl}
              alt={prompt}
              className="w-full h-auto"
            />
            {/* Overlay Actions */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
              <button
                onClick={handleDownload}
                className="px-4 py-2 bg-white/90 hover:bg-white text-gray-800 rounded-lg font-medium text-sm flex items-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4" />
                下载图片
              </button>
            </div>
          </div>

          {/* Enhanced Prompt */}
          {enhancedPrompt && enhancedPrompt !== prompt.trim() && (
            <div className="p-4 border-t border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-gray-500">增强后的 Prompt</span>
                <button
                  onClick={handleCopyPrompt}
                  className="text-xs text-indigo-500 hover:text-indigo-600 flex items-center gap-1"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3" />
                      已复制
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      复制
                    </>
                  )}
                </button>
              </div>
              <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{enhancedPrompt}</p>
            </div>
          )}

          {/* Actions */}
          <div className="p-4 border-t border-gray-100 flex gap-3">
            <button
              onClick={handleDownload}
              className="flex-1 px-4 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              下载
            </button>
            <button
              onClick={() => {
                setImageUrl(null)
                setEnhancedPrompt(null)
                setPrompt('')
              }}
              className="flex-1 px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-sm font-medium transition-colors"
            >
              重新生成
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!imageUrl && !isGenerating && (
        <div className="bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 p-12 text-center">
          <Image className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-400">输入描述后点击生成，AI 将为你创建图片</p>
        </div>
      )}
    </div>
  )
}
