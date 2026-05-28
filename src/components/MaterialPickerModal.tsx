import { useState, useMemo } from 'react'
import { X, Search, ImageIcon, Tag, Package } from 'lucide-react'
import { MaterialItem } from '../types'

interface MaterialPickerModalProps {
  open: boolean
  materials: MaterialItem[]
  onSelect: (material: MaterialItem) => void
  onCancel: () => void
}

export function MaterialPickerModal({ open, materials, onSelect, onCancel }: MaterialPickerModalProps) {
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    if (!search) return materials
    const q = search.toLowerCase()
    return materials.filter((m) =>
      m.productName.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q) ||
      m.brand.toLowerCase().includes(q)
    )
  }, [materials, search])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onCancel}>
      <div className="absolute inset-0 bg-black/40" />
      <div
        className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col animate-[scaleIn_0.2s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-800">从素材库加载</h3>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="px-5 py-3 border-b border-gray-100">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索商品名称、类目、品牌..."
              className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
              autoFocus
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-5">
          {materials.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ImageIcon className="w-8 h-8 text-gray-200 mb-2" />
              <div className="text-sm text-gray-400">素材库为空</div>
              <div className="text-xs text-gray-300 mt-1">在工作台保存素材后可在此处选择</div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="text-sm text-gray-400">未找到匹配的素材</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filtered.map((m) => (
                <button
                  key={m.id}
                  onClick={() => { onSelect(m); setSearch('') }}
                  className="flex items-start gap-3 p-3 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all text-left"
                >
                  <div className="w-14 h-14 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden flex items-center justify-center">
                    {m.image ? (
                      <img src={m.image} alt={m.productName} className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-5 h-5 text-gray-300" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-800 truncate">{m.productName}</div>
                    <div className="flex items-center gap-1 mt-0.5">
                      {m.category && (
                        <span className="text-[10px] text-blue-500 bg-blue-50 px-1 py-0.5 rounded flex items-center gap-0.5">
                          <Tag className="w-2.5 h-2.5" />{m.category}
                        </span>
                      )}
                      {m.brand && (
                        <span className="text-[10px] text-indigo-500 bg-indigo-50 px-1 py-0.5 rounded flex items-center gap-0.5">
                          <Package className="w-2.5 h-2.5" />{m.brand}
                        </span>
                      )}
                    </div>
                    {m.sellingPoints && (
                      <div className="text-[11px] text-gray-400 truncate mt-1">
                        {m.sellingPoints.split(/\n|，|,/)[0]}
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
