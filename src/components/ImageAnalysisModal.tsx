import { useState, useCallback, useEffect } from 'react'
import { X, Sparkles, Copy, Check, Loader2, Camera, Users, Hash, FileText, Zap } from 'lucide-react'
import { ImageAnalysisResult, analyzeProductImage } from '../services/siliconflow'
import { useAppContext } from '../context'

interface ImageAnalysisModalProps {
  open: boolean
  image: string | null
  onApply: (result: ImageAnalysisResult) => void
  onCancel: () => void
}

export function ImageAnalysisModal({ open, image, onApply, onCancel }: ImageAnalysisModalProps) {
  const { showErrorToast } = useAppContext()
  const [result, setResult] = useState<ImageAnalysisResult | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [copiedField, setCopiedField] = useState<string | null>(null)

  const handleAnalyze = useCallback(async () => {
    if (!image || isAnalyzing) return
    setIsAnalyzing(true)
    setResult(null)
    try {
      const res = await analyzeProductImage(image)
      setResult(res)
    } catch (err) {
      showErrorToast('分析失败，请稍后重试', handleAnalyze)
    } finally {
      setIsAnalyzing(false)
    }
  }, [image, isAnalyzing, showErrorToast])

  // Auto-analyze when modal opens with an image
  useEffect(() => {
    if (open && image && !result && !isAnalyzing) {
      handleAnalyze()
    }
  }, [open])

  const handleCopy = useCallback(async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopiedField(field)
    setTimeout(() => setCopiedField(null), 2000)
  }, [])

  const handleClose = useCallback(() => {
    setResult(null)
    onCancel()
  }, [onCancel])

  const handleApply = useCallback(() => {
    if (result) onApply(result)
  }, [result, onApply])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={handleClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-[scaleIn_0.2s_ease-out]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <Camera className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-800">AI 商品图片分析</h3>
              <p className="text-[11px] text-gray-400">基于 Qwen3-VL 视觉模型智能识别商品特征</p>
            </div>
          </div>
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {/* Image Preview */}
          {image && (
            <div className="flex justify-center">
              <img src={image} alt="待分析商品" className="h-32 rounded-lg object-cover shadow-sm border border-gray-200" />
            </div>
          )}

          {/* Analyze Button */}
          {!result && !isAnalyzing && (
            <button
              onClick={handleAnalyze}
              disabled={!image}
              className={`w-full py-3 rounded-xl text-sm font-semibold text-white shadow-sm transition-all flex items-center justify-center gap-2 ${
                image
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 hover:shadow-md active:scale-[0.98]'
                  : 'bg-gray-300 cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              开始分析图片
            </button>
          )}

          {/* Loading State */}
          {isAnalyzing && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="relative mb-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white flex items-center justify-center shadow-sm">
                  <Camera className="w-2.5 h-2.5 text-amber-400" />
                </div>
              </div>
              <div className="text-sm font-medium text-gray-700">AI 正在分析图片...</div>
              <div className="text-xs text-gray-400 mt-1">Qwen3-VL 视觉模型正在识别商品特征</div>
              <div className="mt-4 w-48 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full animate-[shimmer_2s_ease-in-out_infinite]" style={{ width: '60%' }} />
              </div>
            </div>
          )}

          {/* Result */}
          {result && !isAnalyzing && (
            <div className="space-y-3">
              {/* Product Name */}
              <ResultCard
                icon={<Sparkles className="w-3.5 h-3.5" />}
                label="商品名称"
                content={<span className="text-sm font-semibold text-gray-800">{result.productName}</span>}
                onCopy={() => handleCopy(result.productName, 'productName')}
                copied={copiedField === 'productName'}
              />

              {/* Selling Points */}
              <ResultCard
                icon={<Zap className="w-3.5 h-3.5" />}
                label="核心卖点"
                content={
                  <div className="flex flex-wrap gap-1.5">
                    {result.sellingPoints.map((p, i) => (
                      <span key={i} className="inline-block px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">{p}</span>
                    ))}
                  </div>
                }
                onCopy={() => handleCopy(result.sellingPoints.join('\n'), 'sellingPoints')}
                copied={copiedField === 'sellingPoints'}
              />

              {/* Target Audience */}
              <ResultCard
                icon={<Users className="w-3.5 h-3.5" />}
                label="适合人群"
                content={<span className="text-sm text-gray-700">{result.targetAudience}</span>}
                onCopy={() => handleCopy(result.targetAudience, 'targetAudience')}
                copied={copiedField === 'targetAudience'}
              />

              {/* Keywords */}
              <ResultCard
                icon={<Hash className="w-3.5 h-3.5" />}
                label="关键词"
                content={
                  <div className="flex flex-wrap gap-1.5">
                    {result.keywords.map((k, i) => (
                      <span key={i} className="inline-block px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">#{k}</span>
                    ))}
                  </div>
                }
                onCopy={() => handleCopy(result.keywords.map(k => `#${k}`).join(' '), 'keywords')}
                copied={copiedField === 'keywords'}
              />

              {/* Short Copy */}
              <ResultCard
                icon={<FileText className="w-3.5 h-3.5" />}
                label="抖音短文案"
                content={<span className="text-sm text-gray-700 leading-relaxed">{result.shortCopy}</span>}
                onCopy={() => handleCopy(result.shortCopy, 'shortCopy')}
                copied={copiedField === 'shortCopy'}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-gray-100 flex items-center justify-between">
          <p className="text-[11px] text-gray-400">由 Qwen3-VL 视觉模型提供技术支持</p>
          <div className="flex items-center gap-2">
            {result && (
              <button
                onClick={handleApply}
                className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 transition-all shadow-sm"
              >
                应用到表单
              </button>
            )}
            <button
              onClick={handleClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ResultCard({ icon, label, content, onCopy, copied }: {
  icon: React.ReactNode
  label: string
  content: React.ReactNode
  onCopy: () => void
  copied: boolean
}) {
  return (
    <div className="bg-gray-50 rounded-xl border border-gray-100 p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
          {icon}
          {label}
        </div>
        <button
          onClick={onCopy}
          className={`flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-md transition-all ${
            copied
              ? 'text-green-600 bg-green-50'
              : 'text-gray-400 hover:text-indigo-600 hover:bg-indigo-50'
          }`}
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          {copied ? '已复制' : '复制'}
        </button>
      </div>
      {content}
    </div>
  )
}
