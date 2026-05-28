import { useState, useCallback } from 'react'
import { Clock, ChevronDown, ChevronUp, Trash2, Copy, Check, AlertCircle, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppContext } from '../context'

export function History() {
  const { history, deleteHistoryItem, clearHistory } = useAppContext()
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null)
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const toggleExpand = (id: number) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }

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

  const handleDelete = (id: number) => {
    deleteHistoryItem(id)
    setDeleteConfirmId(null)
    if (expandedId === id) setExpandedId(null)
  }

  const handleClearAll = () => {
    clearHistory()
    setShowClearConfirm(false)
    setExpandedId(null)
  }

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sm:p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <h2 className="text-sm font-semibold text-gray-800">历史记录</h2>
            {history.length > 0 && (
              <span className="text-[10px] font-medium text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">{history.length}</span>
            )}
          </div>
          {history.length > 0 && (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="text-xs text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
              清空全部
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
              <Clock className="w-7 h-7 text-gray-300" />
            </div>
            <div className="text-sm text-gray-500">暂无生成历史</div>
            <div className="text-xs text-gray-400 mt-1 mb-4">在工作台生成内容后会自动记录</div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              去生成文案
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((item) => {
              const isExpanded = expandedId === item.id
              return (
                <div
                  key={item.id}
                  className="border border-gray-100 rounded-xl overflow-hidden hover:border-gray-200 transition-all"
                >
                  <div
                    className="flex items-start justify-between gap-3 p-4 cursor-pointer hover:bg-gray-50/50 transition-colors"
                    onClick={() => toggleExpand(item.id)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-sm font-semibold text-gray-800 truncate">{item.productName}</span>
                        <span className="text-[10px] text-gray-300 flex items-center gap-0.5 shrink-0">
                          <Clock className="w-2.5 h-2.5" />{item.createdAt}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 line-clamp-1">{item.title}</div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setDeleteConfirmId(item.id)
                        }}
                        className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="删除"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="px-4 pb-4 space-y-3 border-t border-gray-50">
                      <div className="pt-3">
                        <div className="flex items-center justify-between mb-1">
                          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">推荐标题</div>
                          <button
                            onClick={() => handleCopy(item.title, `title-${item.id}`)}
                            className="flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-md transition-all text-gray-400 hover:text-indigo-600 hover:bg-indigo-50"
                          >
                            {copiedField === `title-${item.id}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            {copiedField === `title-${item.id}` ? '已复制' : '复制'}
                          </button>
                        </div>
                        <div className="text-sm text-gray-700">{item.title}</div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">核心卖点文案</div>
                          <button
                            onClick={() => handleCopy(item.sellingCopy, `selling-${item.id}`)}
                            className="flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-md transition-all text-gray-400 hover:text-indigo-600 hover:bg-indigo-50"
                          >
                            {copiedField === `selling-${item.id}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            {copiedField === `selling-${item.id}` ? '已复制' : '复制'}
                          </button>
                        </div>
                        <div className="text-sm text-gray-700">{item.sellingCopy}</div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">短促销文案</div>
                          <button
                            onClick={() => handleCopy(item.shortPromo, `promo-${item.id}`)}
                            className="flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-md transition-all text-gray-400 hover:text-indigo-600 hover:bg-indigo-50"
                          >
                            {copiedField === `promo-${item.id}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            {copiedField === `promo-${item.id}` ? '已复制' : '复制'}
                          </button>
                        </div>
                        <div className="text-sm text-gray-700">{item.shortPromo}</div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">详情页介绍文案</div>
                          <button
                            onClick={() => handleCopy(item.detailDesc, `desc-${item.id}`)}
                            className="flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-md transition-all text-gray-400 hover:text-indigo-600 hover:bg-indigo-50"
                          >
                            {copiedField === `desc-${item.id}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            {copiedField === `desc-${item.id}` ? '已复制' : '复制'}
                          </button>
                        </div>
                        <div className="text-sm text-gray-700 whitespace-pre-wrap break-words">{item.detailDesc}</div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDeleteConfirmId(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full animate-[scaleIn_0.2s_ease-out]">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-800">确认删除</h3>
                <p className="text-xs text-gray-500 mt-0.5">删除后无法恢复</p>
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-xl transition-colors"
              >
                删除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Confirmation Dialog */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowClearConfirm(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full animate-[scaleIn_0.2s_ease-out]">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-800">清空所有历史记录</h3>
                <p className="text-xs text-gray-500 mt-0.5">共 {history.length} 条记录，清空后无法恢复</p>
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleClearAll}
                className="px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-xl transition-colors"
              >
                确认清空
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
