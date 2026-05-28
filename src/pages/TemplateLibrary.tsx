import { useState, useMemo, useCallback } from 'react'
import { Bookmark, Sparkles, Trash2, Clock, Search, Store, Pencil, X, Check, Copy, Type } from 'lucide-react'
import { useAppContext } from '../context'
import { useNavigate } from 'react-router-dom'
import { SaveTemplateModal } from '../components/SaveTemplateModal'
import { GeneratedContent } from '../types'

const PARTIAL_TYPE_LABELS: Record<string, string> = {
  title: '标题',
  sellingCopy: '卖点文案',
  shortPromo: '短促销',
  detailDesc: '详情文案',
}

const PARTIAL_TYPE_COLORS: Record<string, string> = {
  title: 'text-blue-600 bg-blue-50',
  sellingCopy: 'text-green-600 bg-green-50',
  shortPromo: 'text-orange-600 bg-orange-50',
  detailDesc: 'text-purple-600 bg-purple-50',
}

export function TemplateLibrary() {
  const { templates, handleUpdateTemplate, handleDeleteTemplate, applyTemplateToWorkspace, handleUpdateTemplateResult } = useAppContext()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [storeFilter, setStoreFilter] = useState('')
  const [tagFilter, setTagFilter] = useState('')
  const [editingTpl, setEditingTpl] = useState<typeof templates[0] | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null)
  const [editingField, setEditingField] = useState<{ tplId: number; field: string } | null>(null)
  const [editValue, setEditValue] = useState('')
  const [copiedId, setCopiedId] = useState<number | null>(null)

  const allStores = useMemo(() => {
    const stores = new Set<string>()
    templates.forEach((t) => { if (t.storeName) stores.add(t.storeName) })
    return Array.from(stores).sort()
  }, [templates])

  const allTags = useMemo(() => {
    const tags = new Set<string>()
    templates.forEach((t) => t.tags.forEach((tag) => tags.add(tag)))
    return Array.from(tags).sort()
  }, [templates])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return templates.filter((tpl) => {
      if (q) {
        const inName = tpl.templateName.toLowerCase().includes(q)
        const inProduct = tpl.form.productName.toLowerCase().includes(q)
        const inTitle = tpl.result.title.toLowerCase().includes(q)
        const inCopy = tpl.result.sellingCopy.toLowerCase().includes(q)
        const inPartial = tpl.partialText?.toLowerCase().includes(q) ?? false
        if (!(inName || inProduct || inTitle || inCopy || inPartial)) return false
      }
      if (storeFilter && tpl.storeName !== storeFilter) return false
      if (tagFilter && !tpl.tags.includes(tagFilter)) return false
      return true
    })
  }, [templates, search, storeFilter, tagFilter])

  const doApply = (tpl: typeof templates[0]) => {
    applyTemplateToWorkspace(tpl)
    navigate('/')
  }

  const handleEditConfirm = (templateName: string, storeName: string, tags: string[]) => {
    if (!editingTpl) return
    handleUpdateTemplate(editingTpl.id, { templateName, storeName, tags })
    setEditingTpl(null)
  }

  const confirmDelete = (id: number) => {
    handleDeleteTemplate(id)
    setDeleteConfirmId(null)
  }

  const startEdit = useCallback((tplId: number, field: string, value: string) => {
    setEditingField({ tplId, field })
    setEditValue(value)
  }, [])

  const saveEdit = useCallback((tplId: number) => {
    if (!editingField) return
    handleUpdateTemplateResult(tplId, { [editingField.field]: editValue } as Partial<GeneratedContent>)
    setEditingField(null)
    setEditValue('')
  }, [editingField, editValue, handleUpdateTemplateResult])

  const cancelEdit = useCallback(() => {
    setEditingField(null)
    setEditValue('')
  }, [])

  const copyText = useCallback(async (text: string, id: number) => {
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
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }, [])

  const renderEditableField = (tpl: typeof templates[0], field: string, value: string, className?: string) => {
    const isEditing = editingField?.tplId === tpl.id && editingField?.field === field
    if (isEditing) {
      return (
        <div className="space-y-1">
          <textarea
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="w-full px-2 py-1.5 text-sm rounded-lg border border-indigo-300 focus:ring-2 focus:ring-indigo-100 outline-none resize-none"
            rows={3}
            autoFocus
          />
          <div className="flex gap-1">
            <button onClick={() => saveEdit(tpl.id)} className="p-1 rounded text-green-600 hover:bg-green-50">
              <Check className="w-3.5 h-3.5" />
            </button>
            <button onClick={cancelEdit} className="p-1 rounded text-gray-400 hover:bg-gray-100">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )
    }
    return (
      <div
        onClick={() => startEdit(tpl.id, field, value)}
        className={`cursor-pointer hover:bg-gray-50 rounded px-1 -mx-1 transition-colors group/field ${className || ''}`}
      >
        {value}
        <Pencil className="w-2.5 h-2.5 text-gray-300 inline-block ml-1 opacity-0 group-hover/field:opacity-100 transition-opacity" />
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-5">
          <Bookmark className="w-4 h-4 text-amber-500" />
          <h2 className="text-sm font-semibold text-gray-800">模板库</h2>
          {templates.length > 0 && (
            <span className="text-[10px] font-medium text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">{templates.length}</span>
          )}
        </div>

        {/* Filters */}
        {templates.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-2 mb-5">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索模板名称、商品、标题、文案..."
                className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
              />
            </div>
            {allStores.length > 1 && (
              <select
                value={storeFilter}
                onChange={(e) => setStoreFilter(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all text-gray-700"
              >
                <option value="">全部店铺</option>
                {allStores.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            )}
            {allTags.length > 0 && (
              <select
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all text-gray-700"
              >
                <option value="">全部标签</option>
                {allTags.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            )}
            {(search || storeFilter || tagFilter) && (
              <button
                onClick={() => { setSearch(''); setStoreFilter(''); setTagFilter('') }}
                className="text-xs text-gray-400 hover:text-gray-600 px-2 py-1 shrink-0 flex items-center gap-1"
              >
                <X className="w-3 h-3" /> 清除筛选
              </button>
            )}
          </div>
        )}

        {/* Content */}
        {templates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
              <Bookmark className="w-7 h-7 text-gray-300" />
            </div>
            <div className="text-sm text-gray-500">暂无收藏的模板</div>
            <div className="text-xs text-gray-400 mt-1">在工作台生成结果后点击「收藏为模板」即可保存</div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="text-sm text-gray-400">未找到匹配的模板</div>
            <div className="text-xs text-gray-300 mt-1">尝试调整筛选条件</div>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((tpl) => (
              <div
                key={tpl.id}
                className="border border-gray-100 rounded-xl p-4 hover:border-gray-200 hover:shadow-sm transition-all"
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <span className="text-sm font-semibold text-gray-800 truncate">{tpl.templateName}</span>
                      {tpl.storeName && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded-md shrink-0">
                          <Store className="w-2.5 h-2.5" />{tpl.storeName}
                        </span>
                      )}
                      {tpl.partialType && (
                        <span className={`inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded-md shrink-0 ${PARTIAL_TYPE_COLORS[tpl.partialType] || 'text-gray-500 bg-gray-50'}`}>
                          <Type className="w-2.5 h-2.5" />{PARTIAL_TYPE_LABELS[tpl.partialType] || tpl.partialType}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-gray-400 truncate">商品：{tpl.form.productName}</div>
                    {!tpl.partialType && (
                      renderEditableField(tpl, 'title', tpl.result.title, 'text-xs text-gray-500 mt-0.5 line-clamp-1')
                    )}
                  </div>
                </div>

                {/* Partial content or full content */}
                {tpl.partialType ? (
                  <div className="mb-2">
                    {renderEditableField(tpl, tpl.partialType, tpl.partialText || '', 'text-sm text-gray-700 whitespace-pre-wrap')}
                  </div>
                ) : (
                  <>
                    {/* Tags */}
                    {tpl.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {tpl.tags.map((tag) => (
                          <button
                            key={tag}
                            onClick={() => setTagFilter(tag === tagFilter ? '' : tag)}
                            className={`text-[10px] font-medium px-2 py-0.5 rounded-full transition-colors ${
                              tag === tagFilter
                                ? 'text-white bg-indigo-500'
                                : 'text-gray-500 bg-gray-100 hover:bg-gray-200'
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Selling copy */}
                    {renderEditableField(tpl, 'sellingCopy', tpl.result.sellingCopy, 'text-[11px] text-gray-600 line-clamp-2 mb-2')}
                  </>
                )}

                {/* Bottom row */}
                <div className="flex items-center justify-between">
                  {!tpl.partialType && (
                    <span className="inline-block text-[10px] font-medium text-orange-500 bg-orange-50 px-2 py-0.5 rounded-md truncate max-w-[180px]">
                      {tpl.result.shortPromo}
                    </span>
                  )}
                  {tpl.partialType && <div />}
                  <div className="flex items-center gap-1 shrink-0">
                    {tpl.partialType ? (
                      <button
                        onClick={() => copyText(tpl.partialText || '', tpl.id)}
                        className={`text-[11px] font-medium flex items-center gap-1 px-2.5 py-1.5 rounded-md transition-colors ${
                          copiedId === tpl.id ? 'text-green-600 bg-green-50' : 'text-indigo-600 hover:bg-indigo-50'
                        }`}
                      >
                        {copiedId === tpl.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedId === tpl.id ? '已复制' : '复制文本'}
                      </button>
                    ) : (
                      <button
                        onClick={() => doApply(tpl)}
                        className="text-[11px] font-medium flex items-center gap-1 px-2.5 py-1.5 rounded-md text-indigo-600 hover:bg-indigo-50 transition-colors"
                      >
                        <Sparkles className="w-3 h-3" /> 应用模板
                      </button>
                    )}
                    <button
                      onClick={() => setEditingTpl(tpl)}
                      className="text-[11px] font-medium flex items-center gap-1 px-2 py-1.5 rounded-md text-gray-500 hover:bg-gray-50 transition-colors"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(tpl.id)}
                      className="text-[11px] font-medium flex items-center gap-1 px-2 py-1.5 rounded-md text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <span className="text-[10px] text-gray-300 flex items-center gap-0.5 ml-1">
                      <Clock className="w-2.5 h-2.5" />{tpl.savedAt}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingTpl && (
        <SaveTemplateModal
          open
          title="编辑模板信息"
          initialName={editingTpl.templateName}
          initialStore={editingTpl.storeName}
          initialTags={editingTpl.tags.join('，')}
          onConfirm={handleEditConfirm}
          onCancel={() => setEditingTpl(null)}
          confirmLabel="保存修改"
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDeleteConfirmId(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 animate-[scaleIn_0.2s_ease-out]">
            <div className="text-center">
              <div className="w-11 h-11 rounded-xl bg-red-50 flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-5 h-5 text-red-500" />
              </div>
              <h3 className="text-sm font-semibold text-gray-800 mb-1">确认删除模板？</h3>
              <p className="text-xs text-gray-500">删除后无法恢复，是否确认删除该模板？</p>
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
