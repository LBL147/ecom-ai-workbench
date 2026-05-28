import { useState, useCallback } from 'react'
import { X, Sparkles, Copy, Check, Loader2, RefreshCw } from 'lucide-react'
import { FormData } from '../types'
import { DouyinCopyStyle, DOUYIN_STYLE_CONFIG, generateAICopy } from '../services/deepseek'
import { useAppContext } from '../context'

interface AICopyModalProps {
  open: boolean
  formData: FormData
  onCancel: () => void
}

export function AICopyModal({ open, formData, onCancel }: AICopyModalProps) {
  const { showErrorToast } = useAppContext()
  const [selectedStyle, setSelectedStyle] = useState<DouyinCopyStyle>('带货话术')
  const [generatedContent, setGeneratedContent] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [history, setHistory] = useState<{ style: DouyinCopyStyle; content: string }[]>([])

  const handleGenerate = useCallback(async () => {
    if (!formData.productName || isGenerating) return
    setIsGenerating(true)
    setGeneratedContent(null)

    try {
      const content = await generateAICopy(formData, selectedStyle)
      setGeneratedContent(content)
      setHistory(prev => [{ style: selectedStyle, content }, ...prev])
    } catch (err) {
      showErrorToast('生成失败，请稍后重试', handleGenerate)
    } finally {
      setIsGenerating(false)
    }
  }, [formData, selectedStyle, isGenerating, showErrorToast])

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

  const handleCopyAll = useCallback(async () => {
    if (!generatedContent) return
    await handleCopy(generatedContent, 'all')
  }, [generatedContent, handleCopy])

  const handleRegenerate = useCallback(() => {
    setGeneratedContent(null)
    handleGenerate()
  }, [handleGenerate])

  const handleClose = useCallback(() => {
    setGeneratedContent(null)
    setHistory([])
    onCancel()
  }, [onCancel])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={handleClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-[scaleIn_0.2s_ease-out]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-800">AI 抖音文案生成</h3>
              <p className="text-[11px] text-gray-400">基于 DeepSeek AI 生成多种风格的抖音电商文案</p>
            </div>
          </div>
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {/* Style Selection */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-gray-600">选择文案风格</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(Object.keys(DOUYIN_STYLE_CONFIG) as DouyinCopyStyle[]).map((s) => {
                const cfg = DOUYIN_STYLE_CONFIG[s]
                const active = selectedStyle === s
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSelectedStyle(s)
                      setGeneratedContent(null)
                    }}
                    className={`relative px-3 py-2.5 rounded-xl border text-left transition-all ${
                      active
                        ? `${cfg.bg} ${cfg.border} ring-1 ${cfg.color.replace('text-', 'ring-')}-300`
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-base">{cfg.emoji}</span>
                      <span className={`text-xs font-semibold ${active ? cfg.color : 'text-gray-700'}`}>{cfg.label}</span>
                    </div>
                    <div className={`text-[10px] mt-0.5 leading-tight ${active ? 'text-gray-500' : 'text-gray-400'}`}>{cfg.desc}</div>
                    {active && (
                      <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-current opacity-60" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={!formData.productName || isGenerating}
            className={`w-full py-3 rounded-xl text-sm font-semibold text-white shadow-sm transition-all flex items-center justify-center gap-2 ${
              formData.productName && !isGenerating
                ? 'bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 hover:shadow-md active:scale-[0.98]'
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            {isGenerating ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> AI 生成中...</>
            ) : (
              <><Sparkles className="w-4 h-4" /> 生成「{selectedStyle}」文案</>
            )}
          </button>

          {/* Loading State */}
          {isGenerating && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="relative mb-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white flex items-center justify-center shadow-sm">
                  <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                </div>
              </div>
              <div className="text-sm font-medium text-gray-700">DeepSeek AI 正在创作中...</div>
              <div className="text-xs text-gray-400 mt-1">根据商品信息生成「{selectedStyle}」风格文案</div>
              <div className="mt-4 w-48 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full animate-[shimmer_2s_ease-in-out_infinite]" style={{ width: '60%' }} />
              </div>
            </div>
          )}

          {/* Generated Result */}
          {generatedContent && !isGenerating && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm">{DOUYIN_STYLE_CONFIG[selectedStyle].emoji}</span>
                  <span className="text-xs font-semibold text-gray-700">「{selectedStyle}」文案结果</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleCopyAll}
                    className={`flex items-center gap-1 text-[11px] font-medium px-2.5 py-1.5 rounded-lg transition-all ${
                      copiedField === 'all'
                        ? 'text-green-600 bg-green-50'
                        : 'text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50'
                    }`}
                  >
                    {copiedField === 'all' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedField === 'all' ? '已复制' : '复制全部'}
                  </button>
                  <button
                    onClick={handleRegenerate}
                    className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1.5 rounded-lg text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
                  >
                    <RefreshCw className="w-3 h-3" /> 重新生成
                  </button>
                </div>
              </div>
              <div className="bg-gray-50 rounded-xl border border-gray-100 p-4">
                <pre className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap font-sans">{generatedContent}</pre>
              </div>
            </div>
          )}

          {/* History */}
          {history.length > 1 && !isGenerating && (
            <div className="space-y-2">
              <div className="text-xs font-medium text-gray-500">本次生成记录</div>
              {history.slice(1).map((item, idx) => (
                <details key={idx} className="group">
                  <summary className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-50 border border-gray-100 cursor-pointer hover:bg-gray-100 transition-colors">
                    <span className="text-sm">{DOUYIN_STYLE_CONFIG[item.style].emoji}</span>
                    <span className="text-xs text-gray-600 flex-1">「{item.style}」文案</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleCopy(item.content, `history-${idx}`)
                      }}
                      className="text-[11px] text-gray-400 hover:text-indigo-600 transition-colors"
                    >
                      {copiedField === `history-${idx}` ? '已复制' : '复制'}
                    </button>
                  </summary>
                  <div className="mt-2 px-3 py-3 bg-white rounded-lg border border-gray-100">
                    <pre className="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap font-sans">{item.content}</pre>
                  </div>
                </details>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-gray-100 flex items-center justify-between">
          <p className="text-[11px] text-gray-400">由 DeepSeek AI 提供技术支持</p>
          <button
            onClick={handleClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  )
}
