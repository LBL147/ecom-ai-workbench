import { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import {
  AppContextType, TemplateItem, HistoryItem, AppSettings,
  PendingApplyData, SaveTemplateFields, FormData, GeneratedContent,
  DEFAULT_FORM_DATA, MaterialItem,
} from './types'
import { formatNow } from './generate'
import { generateDraft } from './services/deepseek'
import { useLocalStorage } from './hooks/useLocalStorage'
import { MOCK_HISTORY } from './data/mockHistory'

const AppContext = createContext<AppContextType | null>(null)

export function useAppContext(): AppContextType {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppContext must be used within AppProvider')
  return ctx
}

function getInitialHistory(): HistoryItem[] {
  try {
    const stored = localStorage.getItem('ew-history')
    if (stored) {
      const parsed = JSON.parse(stored)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    }
  } catch {
    // ignore parse errors
  }
  // No valid history found, use mock data
  localStorage.setItem('ew-history', JSON.stringify(MOCK_HISTORY))
  return MOCK_HISTORY
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [templates, setTemplates] = useLocalStorage<TemplateItem[]>('ew-templates', [])
  const [history, setHistory] = useLocalStorage<HistoryItem[]>('ew-history', getInitialHistory())
  const [settings, setSettings] = useLocalStorage<AppSettings>('ew-settings', {
    defaultStyle: '专业简洁',
    defaultPromotion: '',
    defaultBrand: '',
  })
  const [workspaceForm, setWorkspaceForm] = useLocalStorage<FormData>('ew-workspace-form', {
    ...DEFAULT_FORM_DATA,
    style: settings.defaultStyle,
    promotion: settings.defaultPromotion,
  })
  const [workspaceImage, setWorkspaceImage] = useLocalStorage<string | null>('ew-workspace-image', null)
  const [workspaceResult, setWorkspaceResult] = useLocalStorage<GeneratedContent | null>('ew-workspace-result', null)
  const [activeTemplateId, setActiveTemplateId] = useLocalStorage<number | null>('ew-active-tpl', null)
  const [materials, setMaterials] = useLocalStorage<MaterialItem[]>('ew-materials', [])

  // Transient UI state - not persisted
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [toastType, setToastType] = useState<'success' | 'error'>('success')
  const [toastRetryFn, setToastRetryFn] = useState<(() => void) | null>(null)
  const [pendingApply, setPendingApply] = useState<PendingApplyData | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generateError, setGenerateError] = useState<string | null>(null)

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg)
    setToastType('success')
    setToastRetryFn(null)
    setTimeout(() => setToastMessage(null), 2500)
  }, [])

  const showErrorToast = useCallback((msg: string, onRetry?: () => void) => {
    setToastMessage(msg)
    setToastType('error')
    setToastRetryFn(() => onRetry || null)
    setTimeout(() => {
      setToastMessage(null)
      setToastRetryFn(null)
    }, 5000)
  }, [])

  const handleSaveAsTemplate = useCallback((
    fields: SaveTemplateFields,
    form: FormData,
    result: GeneratedContent,
    partialType?: string,
    partialText?: string,
  ) => {
    const item: TemplateItem = {
      id: Date.now(),
      templateName: fields.templateName.trim(),
      storeName: fields.storeName.trim(),
      tags: fields.tags.map((t) => t.trim()).filter(Boolean),
      form: { ...form },
      result: { ...result },
      savedAt: formatNow(),
      ...(partialType ? { partialType: partialType as TemplateItem['partialType'], partialText } : {}),
    }
    setTemplates((prev) => [item, ...prev])
    showToast(partialType ? '已收藏片段到模板库' : '已收藏到模板库')
  }, [showToast, setTemplates])

  const applyTemplateToWorkspace = useCallback((tpl: TemplateItem) => {
    setPendingApply({
      form: { ...tpl.form },
      result: null,
    })
    setActiveTemplateId(tpl.id)
    showToast('已载入模板，可修改后生成新内容')
  }, [showToast, setActiveTemplateId])

  const consumePendingApply = useCallback(() => {
    setPendingApply(null)
  }, [])

  const handleUpdateTemplate = useCallback((id: number, fields: SaveTemplateFields) => {
    setTemplates((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              templateName: fields.templateName.trim(),
              storeName: fields.storeName.trim(),
              tags: fields.tags.map((tag) => tag.trim()).filter(Boolean),
            }
          : t
      )
    )
    showToast('模板信息已更新')
  }, [showToast, setTemplates])

  const handleDeleteTemplate = useCallback((id: number) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id))
    showToast('模板已删除')
  }, [showToast, setTemplates])

  const addHistoryItem = useCallback((item: Omit<HistoryItem, 'id' | 'createdAt'>) => {
    const historyItem: HistoryItem = {
      ...item,
      id: Date.now(),
      createdAt: formatNow(),
    }
    setHistory((prev) => [historyItem, ...prev])
  }, [setHistory])

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }))
  }, [setSettings])

  const deleteHistoryItem = useCallback((id: number) => {
    setHistory((prev) => prev.filter((item) => item.id !== id))
    showToast('历史记录已删除')
  }, [setHistory, showToast])

  const clearHistory = useCallback(() => {
    setHistory([])
    showToast('历史记录已清空')
  }, [setHistory, showToast])

  const clearAllData = useCallback(() => {
    const keys = ['ew-templates', 'ew-history', 'ew-settings', 'ew-workspace-form', 'ew-workspace-image', 'ew-workspace-result', 'ew-active-tpl', 'ew-materials']
    keys.forEach((key) => localStorage.removeItem(key))
    setTemplates([])
    setHistory([])
    setSettings({ defaultStyle: '专业简洁', defaultPromotion: '', defaultBrand: '' })
    setWorkspaceForm({ ...DEFAULT_FORM_DATA, style: '专业简洁', promotion: '' })
    setWorkspaceImage(null)
    setWorkspaceResult(null)
    setActiveTemplateId(null)
    setMaterials([])
    showToast('所有数据已清空')
  }, [setTemplates, setHistory, setSettings, setWorkspaceForm, setWorkspaceImage, setWorkspaceResult, setActiveTemplateId, setMaterials, showToast])

  const handleSaveMaterial = useCallback((item: Omit<MaterialItem, 'id' | 'savedAt'>) => {
    const material: MaterialItem = { ...item, id: Date.now(), savedAt: formatNow() }
    setMaterials((prev) => [material, ...prev])
    showToast('已保存到素材库')
  }, [setMaterials, showToast])

  const handleDeleteMaterial = useCallback((id: number) => {
    setMaterials((prev) => prev.filter((m) => m.id !== id))
    showToast('素材已删除')
  }, [setMaterials, showToast])

  const handleUpdateTemplateResult = useCallback((id: number, result: Partial<GeneratedContent>) => {
    setTemplates((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, result: { ...t.result, ...result } } : t
      )
    )
    showToast('模板内容已更新')
  }, [setTemplates, showToast])

  const clearGenerateError = useCallback(() => {
    setGenerateError(null)
  }, [])

  const handleGenerateDraft = useCallback(async () => {
    if (!workspaceForm.productName || isGenerating) return
    setIsGenerating(true)
    setGenerateError(null)
    setActiveTemplateId(null)
    try {
      const newResult = await generateDraft(workspaceForm)
      setWorkspaceResult(newResult)
      addHistoryItem({
        productName: workspaceForm.productName,
        title: newResult.title,
        sellingCopy: newResult.sellingCopy,
        shortPromo: newResult.shortPromo,
        detailDesc: newResult.detailDesc,
      })
    } catch (err) {
      const errorMsg = '生成失败，请稍后重试'
      setGenerateError(errorMsg)
      showErrorToast(errorMsg, handleGenerateDraft)
    } finally {
      setIsGenerating(false)
    }
  }, [workspaceForm, isGenerating, setActiveTemplateId, setWorkspaceResult, addHistoryItem, showErrorToast])

  return (
    <AppContext.Provider value={{
      templates,
      history,
      settings,
      toastMessage,
      toastType,
      toastRetryFn,
      pendingApply,
      activeTemplateId,
      setActiveTemplateId,
      workspaceForm,
      workspaceImage,
      workspaceResult,
      setWorkspaceForm,
      setWorkspaceImage,
      setWorkspaceResult,
      showToast,
      showErrorToast,
      handleSaveAsTemplate,
      applyTemplateToWorkspace,
      consumePendingApply,
      handleUpdateTemplate,
      handleDeleteTemplate,
      addHistoryItem,
      deleteHistoryItem,
      updateSettings,
      clearHistory,
      clearAllData,
      materials,
      handleSaveMaterial,
      handleDeleteMaterial,
      handleUpdateTemplateResult,
      isGenerating,
      generateError,
      handleGenerateDraft,
      clearGenerateError,
    }}>
      {children}
    </AppContext.Provider>
  )
}
