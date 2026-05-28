import { useState, useMemo } from 'react'
import { FolderOpen, Search, Trash2, Download, ImageIcon, Clock, X, Package, Tag } from 'lucide-react'
import { useAppContext } from '../context'
import { useNavigate } from 'react-router-dom'

export function MaterialLibrary() {
  const { materials, handleDeleteMaterial, setWorkspaceForm, setWorkspaceImage, showToast } = useAppContext()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null)

  const allCategories = useMemo(() => {
    const cats = new Set<string>()
    materials.forEach((m) => { if (m.category) cats.add(m.category) })
    return Array.from(cats).sort()
  }, [materials])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return materials.filter((m) => {
      if (q) {
        const inName = m.productName.toLowerCase().includes(q)
        const inCategory = m.category.toLowerCase().includes(q)
        const inBrand = m.brand.toLowerCase().includes(q)
        if (!(inName || inCategory || inBrand)) return false
      }
      if (categoryFilter && m.category !== categoryFilter) return false
      return true
    })
  }, [materials, search, categoryFilter])

  const loadToWorkspace = (m: typeof materials[0]) => {
    setWorkspaceForm({
      productName: m.productName,
      category: m.category,
      price: m.price,
      sellingPoints: m.sellingPoints,
      targetAudience: m.targetAudience,
      usageScenario: m.usageScenario,
      promotion: '',
      style: '专业简洁',
      brand: m.brand,
      material: '',
      size: '',
      color: '',
    })
    setWorkspaceImage(m.image)
    showToast('已加载到工作台')
    navigate('/')
  }

  const confirmDelete = (id: number) => {
    handleDeleteMaterial(id)
    setDeleteConfirmId(null)
  }

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-5">
          <FolderOpen className="w-4 h-4 text-emerald-500" />
          <h2 className="text-sm font-semibold text-gray-800">素材库</h2>
          {materials.length > 0 && (
            <span className="text-[10px] font-medium text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">{materials.length}</span>
          )}
        </div>

        {/* Filters */}
        {materials.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-2 mb-5">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索商品名称、类目、品牌..."
                className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
              />
            </div>
            {allCategories.length > 1 && (
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all text-gray-700"
              >
                <option value="">全部类目</option>
                {allCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            )}
            {(search || categoryFilter) && (
              <button
                onClick={() => { setSearch(''); setCategoryFilter('') }}
                className="text-xs text-gray-400 hover:text-gray-600 px-2 py-1 shrink-0 flex items-center gap-1"
              >
                <X className="w-3 h-3" /> 清除筛选
              </button>
            )}
          </div>
        )}

        {/* Content */}
        {materials.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
              <FolderOpen className="w-7 h-7 text-gray-300" />
            </div>
            <div className="text-sm text-gray-500">暂无保存的素材</div>
            <div className="text-xs text-gray-400 mt-1">在工作台填写商品信息后点击「保存到素材库」即可保存</div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="text-sm text-gray-400">未找到匹配的素材</div>
            <div className="text-xs text-gray-300 mt-1">尝试调整筛选条件</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.map((m) => (
              <div
                key={m.id}
                className="border border-gray-100 rounded-xl overflow-hidden hover:border-gray-200 hover:shadow-sm transition-all"
              >
                {/* Image */}
                <div className="aspect-[4/3] bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center overflow-hidden">
                  {m.image ? (
                    <img src={m.image} alt={m.productName} className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-gray-200" />
                  )}
                </div>

                <div className="p-3.5">
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-gray-800 truncate">{m.productName}</div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {m.category && (
                          <span className="text-[10px] font-medium text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                            <Tag className="w-2.5 h-2.5" />{m.category}
                          </span>
                        )}
                        {m.brand && (
                          <span className="text-[10px] font-medium text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                            <Package className="w-2.5 h-2.5" />{m.brand}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {m.sellingPoints && (
                    <div className="text-[11px] text-gray-500 line-clamp-2 mb-2">
                      {m.sellingPoints.split(/\n|，|,/)[0]}
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-gray-300 flex items-center gap-0.5">
                      <Clock className="w-2.5 h-2.5" />{m.savedAt}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => loadToWorkspace(m)}
                        className="text-[11px] font-medium flex items-center gap-1 px-2.5 py-1.5 rounded-md text-indigo-600 hover:bg-indigo-50 transition-colors"
                      >
                        <Download className="w-3 h-3" /> 加载
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(m.id)}
                        className="text-[11px] font-medium flex items-center gap-1 px-2 py-1.5 rounded-md text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      {deleteConfirmId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDeleteConfirmId(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <div className="text-center">
              <div className="w-11 h-11 rounded-xl bg-red-50 flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-5 h-5 text-red-500" />
              </div>
              <h3 className="text-sm font-semibold text-gray-800 mb-1">确认删除素材？</h3>
              <p className="text-xs text-gray-500">删除后无法恢复，是否确认删除？</p>
            </div>
            <div className="flex gap-2 mt-5">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all"
              >
                取消
              </button>
              <button
                onClick={() => confirmDelete(deleteConfirmId)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-500 hover:bg-red-600 shadow-sm transition-all"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
