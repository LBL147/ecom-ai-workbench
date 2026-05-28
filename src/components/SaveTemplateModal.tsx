import { useState, useEffect } from 'react'
import { X, Tag, Store, FileText } from 'lucide-react'

interface SaveTemplateModalProps {
  open: boolean
  title: string
  initialName?: string
  initialStore?: string
  initialTags?: string
  onConfirm: (templateName: string, storeName: string, tags: string[]) => void
  onCancel: () => void
  confirmLabel?: string
}

export function SaveTemplateModal({
  open,
  title,
  initialName = '',
  initialStore = '',
  initialTags = '',
  onConfirm,
  onCancel,
  confirmLabel = '确认收藏',
}: SaveTemplateModalProps) {
  const [name, setName] = useState(initialName)
  const [store, setStore] = useState(initialStore)
  const [tagsInput, setTagsInput] = useState(initialTags)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setName(initialName)
      setStore(initialStore)
      setTagsInput(initialTags)
      setError('')
    }
  }, [open, initialName, initialStore, initialTags])

  const handleSubmit = () => {
    const trimmed = name.trim()
    if (!trimmed) {
      setError('请填写模板名称')
      return
    }
    const tags = tagsInput
      .split(/[,，]/)
      .map((t) => t.trim())
      .filter(Boolean)
    onConfirm(trimmed, store.trim(), tags)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-[scaleIn_0.2s_ease-out]">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
              <FileText className="w-3 h-3" /> 模板名称 <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); setError('') }}
              placeholder="例如：夏季防晒衣促销模板"
              className={`w-full px-3 py-2 text-sm rounded-lg border outline-none transition-all placeholder:text-gray-300 ${
                error
                  ? 'border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-100'
                  : 'border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'
              }`}
              autoFocus
              onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit() }}
            />
            {error && <p className="text-[11px] text-red-500">{error}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
              <Store className="w-3 h-3" /> 所属店铺
            </label>
            <input
              type="text"
              value={store}
              onChange={(e) => setStore(e.target.value)}
              placeholder="例如：抖音旗舰店、淘宝店铺"
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
              onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit() }}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
              <Tag className="w-3 h-3" /> 标签
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="例如：主图模板、大促、夏季"
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
              onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit() }}
            />
            <p className="text-[11px] text-gray-400">多个标签用逗号分隔</p>
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 shadow-sm transition-all"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
