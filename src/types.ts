import type { Dispatch, SetStateAction } from 'react'

export type Style = '专业简洁' | '活泼种草' | '高端质感' | '促销转化'

export interface FormData {
  productName: string
  category: string
  price: string
  sellingPoints: string
  targetAudience: string
  usageScenario: string
  promotion: string
  style: Style
  brand: string
  material: string
  size: string
  color: string
}

export interface GeneratedContent {
  title: string
  sellingCopy: string
  shortPromo: string
  detailDesc: string
}

export interface TemplateItem {
  id: number
  templateName: string
  storeName: string
  tags: string[]
  form: FormData
  result: GeneratedContent
  savedAt: string
  partialType?: 'title' | 'sellingCopy' | 'shortPromo' | 'detailDesc'
  partialText?: string
}

export interface MaterialItem {
  id: number
  productName: string
  category: string
  brand: string
  image: string | null
  sellingPoints: string
  targetAudience: string
  usageScenario: string
  price: string
  savedAt: string
}

export interface HistoryItem {
  id: number
  productName: string
  title: string
  sellingCopy: string
  shortPromo: string
  detailDesc: string
  createdAt: string
}

export type BatchItemStatus = 'pending' | 'generating' | 'done' | 'error'

export interface ProductItem {
  id: number
  form: FormData
  image?: string
  result?: GeneratedContent
  status: BatchItemStatus
  error?: string
}

export interface AppSettings {
  defaultStyle: Style
  defaultPromotion: string
  defaultBrand: string
}

export interface PendingApplyData {
  form: FormData
  result: GeneratedContent | null
}

export interface SaveTemplateFields {
  templateName: string
  storeName: string
  tags: string[]
}

export interface AppContextType {
  templates: TemplateItem[]
  history: HistoryItem[]
  settings: AppSettings
  toastMessage: string | null
  toastType: 'success' | 'error'
  toastRetryFn: (() => void) | null
  pendingApply: PendingApplyData | null
  activeTemplateId: number | null
  setActiveTemplateId: (id: number | null) => void
  workspaceForm: FormData
  workspaceImage: string | null
  workspaceResult: GeneratedContent | null
  setWorkspaceForm: Dispatch<SetStateAction<FormData>>
  setWorkspaceImage: Dispatch<SetStateAction<string | null>>
  setWorkspaceResult: Dispatch<SetStateAction<GeneratedContent | null>>
  showToast: (msg: string) => void
  showErrorToast: (msg: string, onRetry?: () => void) => void
  handleSaveAsTemplate: (fields: SaveTemplateFields, form: FormData, result: GeneratedContent, partialType?: string, partialText?: string) => void
  applyTemplateToWorkspace: (tpl: TemplateItem) => void
  consumePendingApply: () => void
  handleUpdateTemplate: (id: number, fields: SaveTemplateFields) => void
  handleDeleteTemplate: (id: number) => void
  addHistoryItem: (item: Omit<HistoryItem, 'id' | 'createdAt'>) => void
  deleteHistoryItem: (id: number) => void
  updateSettings: (partial: Partial<AppSettings>) => void
  clearHistory: () => void
  clearAllData: () => void
  materials: MaterialItem[]
  handleSaveMaterial: (item: Omit<MaterialItem, 'id' | 'savedAt'>) => void
  handleDeleteMaterial: (id: number) => void
  handleUpdateTemplateResult: (id: number, result: Partial<GeneratedContent>) => void
  isGenerating: boolean
  generateError: string | null
  handleGenerateDraft: () => Promise<void>
  clearGenerateError: () => void
}

export const DEFAULT_FORM_DATA: FormData = {
  productName: '',
  category: '',
  price: '',
  sellingPoints: '',
  targetAudience: '',
  usageScenario: '',
  promotion: '',
  style: '专业简洁',
  brand: '',
  material: '',
  size: '',
  color: '',
}
