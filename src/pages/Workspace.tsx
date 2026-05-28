import { useState, useCallback, useEffect } from 'react'
import {
  Upload, ImageIcon, Sparkles, RefreshCw, ShoppingBag, Tag, Users,
  MapPin, Megaphone, Palette, Package, DollarSign, FileText, Loader2, Bookmark,
  FolderOpen, ChevronDown, ChevronUp, Wand2, Camera, Lightbulb, Copy, Check,
} from 'lucide-react'
import { FormData, SaveTemplateFields } from '../types'
import { STYLE_CONFIG } from '../generate'
import { useAppContext } from '../context'
import { CopySection } from '../components/CopySection'
import { SaveTemplateModal } from '../components/SaveTemplateModal'
import { MaterialPickerModal } from '../components/MaterialPickerModal'
import { AICopyModal } from '../components/AICopyModal'
import { ImageAnalysisModal } from '../components/ImageAnalysisModal'
import type { ImageAnalysisResult } from '../services/siliconflow'

export function Workspace() {
  const {
    settings, handleSaveAsTemplate, pendingApply, consumePendingApply,
    activeTemplateId, setActiveTemplateId, templates,
    workspaceForm: form, workspaceImage: image, workspaceResult: result,
    setWorkspaceForm: setForm, setWorkspaceImage: setImage, setWorkspaceResult: setResult,
    materials, handleSaveMaterial,
    isGenerating, generateError, handleGenerateDraft, clearGenerateError,
  } = useAppContext()

  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [showMaterialPicker, setShowMaterialPicker] = useState(false)
  const [partialSaveField, setPartialSaveField] = useState<{ field: string; text: string } | null>(null)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [showAICopyModal, setShowAICopyModal] = useState(false)
  const [showImageAnalysis, setShowImageAnalysis] = useState(false)

  const activeTemplate = activeTemplateId ? templates.find(t => t.id === activeTemplateId) : null

  useEffect(() => {
    if (pendingApply) {
      setForm(pendingApply.form)
      if (pendingApply.result) {
        setResult(pendingApply.result)
      }
      clearGenerateError()
      consumePendingApply()
    }
  }, [pendingApply, consumePendingApply])

  const handleChange = useCallback((field: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }, [])

  const handleImageUpload = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (e) => setImage(e.target?.result as string)
    reader.readAsDataURL(file)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      const file = e.dataTransfer.files[0]
      if (file) handleImageUpload(file)
    },
    [handleImageUpload]
  )


  const handleFillExample = useCallback(() => {
    setForm({
      productName: '云朵衣橱 夏季轻薄防晒衣',
      category: '女装',
      price: '¥129',
      sellingPoints: '轻薄透气\nUPF50+防晒\n冰丝材质\n浅蓝色百搭',
      targetAudience: '通勤女性、户外出行人群',
      usageScenario: '夏季通勤、户外出行',
      promotion: '限时8折',
      style: '活泼种草',
      brand: '云朵衣橱',
      material: '冰丝',
      size: 'S/M/L/XL',
      color: '浅蓝色',
    })
    setImage(null)
    setResult(null)
    clearGenerateError()
  }, [])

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
    if (!result) return
    const allText = `【推荐标题】\n${result.title}\n\n【核心卖点文案】\n${result.sellingCopy}\n\n【短促销文案】\n${result.shortPromo}\n\n【详情页介绍文案】\n${result.detailDesc}`
    await handleCopy(allText, 'copy-all')
  }, [result, handleCopy])

  const doSaveAsTemplate = useCallback(() => {
    if (result) setShowSaveModal(true)
  }, [result])

  const handleModalConfirm = useCallback((templateName: string, storeName: string, tags: string[]) => {
    if (!result) return
    const fields: SaveTemplateFields = { templateName, storeName, tags }
    if (partialSaveField) {
      handleSaveAsTemplate(fields, form, result, partialSaveField.field, partialSaveField.text)
      setPartialSaveField(null)
    } else {
      handleSaveAsTemplate(fields, form, result)
    }
    setShowSaveModal(false)
  }, [result, form, handleSaveAsTemplate, partialSaveField])

  const handleSaveToMaterial = useCallback(() => {
    if (!form.productName) return
    handleSaveMaterial({
      productName: form.productName,
      category: form.category,
      brand: '',
      image,
      sellingPoints: form.sellingPoints,
      targetAudience: form.targetAudience,
      usageScenario: form.usageScenario,
      price: form.price,
    })
  }, [form, image, handleSaveMaterial])

  const handleLoadMaterial = useCallback((m: typeof materials[0]) => {
    setForm({
      productName: m.productName,
      category: m.category,
      price: m.price,
      sellingPoints: m.sellingPoints,
      targetAudience: m.targetAudience,
      usageScenario: m.usageScenario,
      promotion: '',
      style: form.style,
      brand: m.brand,
      material: '',
      size: '',
      color: '',
    })
    setImage(m.image)
    setResult(null)
    setShowMaterialPicker(false)
  }, [setForm, setImage, setResult, form.style])

  const handlePartialCollect = useCallback((field: string, text: string) => {
    setPartialSaveField({ field, text })
    setShowSaveModal(true)
  }, [])

  const handleApplyAnalysis = useCallback((analysis: ImageAnalysisResult) => {
    setForm(prev => ({
      ...prev,
      productName: analysis.productName || prev.productName,
      category: analysis.category || prev.category,
      sellingPoints: analysis.sellingPoints.join('\n') || prev.sellingPoints,
      targetAudience: analysis.targetAudience || prev.targetAudience,
    }))
    setShowImageAnalysis(false)
  }, [setForm])

  return (
    <>
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Input Form */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-5">
              <FileText className="w-4 h-4 text-indigo-500" />
              <h2 className="text-sm font-semibold text-gray-800">商品信息输入</h2>
            </div>

            {activeTemplate && (
              <div className="mb-4 flex items-center gap-2 px-3 py-2 rounded-lg bg-indigo-50 border border-indigo-100 text-xs text-indigo-700">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="flex-1 truncate">基于模板「{activeTemplate.templateName}」生成 — 修改商品信息后点击生成</span>
                <button
                  onClick={() => setActiveTemplateId(null)}
                  className="shrink-0 text-indigo-400 hover:text-indigo-600 transition-colors"
                >
                  清除
                </button>
              </div>
            )}

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                    <Package className="w-3 h-3" /> 商品名称
                  </label>
                  <input
                    type="text"
                    value={form.productName}
                    onChange={(e) => handleChange('productName', e.target.value)}
                    placeholder="例如：无线降噪耳机"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                    <Tag className="w-3 h-3" /> 商品类目
                  </label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => handleChange('category', e.target.value)}
                    placeholder="例如：数码配件"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                    <DollarSign className="w-3 h-3" /> 商品价格
                  </label>
                  <input
                    type="text"
                    value={form.price}
                    onChange={(e) => handleChange('price', e.target.value)}
                    placeholder="例如：¥299"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                    <Users className="w-3 h-3" /> 目标人群
                  </label>
                  <input
                    type="text"
                    value={form.targetAudience}
                    onChange={(e) => handleChange('targetAudience', e.target.value)}
                    placeholder="例如：上班族、学生党"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                  <ShoppingBag className="w-3 h-3" /> 商品卖点
                </label>
                <textarea
                  value={form.sellingPoints}
                  onChange={(e) => handleChange('sellingPoints', e.target.value)}
                  placeholder="每行一个卖点，例如：&#10;40dB深度降噪&#10;30小时超长续航&#10;蓝牙5.3低延迟"
                  rows={4}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300 resize-none"
                />
              </div>

              {/* Advanced Fields Toggle */}
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showAdvanced ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                {showAdvanced ? '收起更多字段' : '展开更多字段（品牌、材质、尺寸、颜色）'}
              </button>

              {showAdvanced && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                      <Package className="w-3 h-3" /> 品牌
                    </label>
                    <input
                      type="text"
                      value={form.brand}
                      onChange={(e) => handleChange('brand', e.target.value)}
                      placeholder="例如：Nike、华为"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                      <Tag className="w-3 h-3" /> 材质
                    </label>
                    <input
                      type="text"
                      value={form.material}
                      onChange={(e) => handleChange('material', e.target.value)}
                      placeholder="例如：纯棉、不锈钢"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> 尺寸
                    </label>
                    <input
                      type="text"
                      value={form.size}
                      onChange={(e) => handleChange('size', e.target.value)}
                      placeholder="例如：S/M/L/XL"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                      <Palette className="w-3 h-3" /> 颜色
                    </label>
                    <input
                      type="text"
                      value={form.color}
                      onChange={(e) => handleChange('color', e.target.value)}
                      placeholder="例如：黑色、星空灰"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> 使用场景
                  </label>
                  <input
                    type="text"
                    value={form.usageScenario}
                    onChange={(e) => handleChange('usageScenario', e.target.value)}
                    placeholder="例如：通勤、办公"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                    <Megaphone className="w-3 h-3" /> 促销信息
                  </label>
                  <input
                    type="text"
                    value={form.promotion}
                    onChange={(e) => handleChange('promotion', e.target.value)}
                    placeholder="例如：满200减30"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                  <Palette className="w-3 h-3" /> 文案风格
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(STYLE_CONFIG) as (keyof typeof STYLE_CONFIG)[]).map((s) => {
                    const cfg = STYLE_CONFIG[s]
                    const active = form.style === s
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleChange('style', s)}
                        className={`relative px-3 py-2.5 rounded-xl border text-left transition-all ${
                          active
                            ? `${cfg.bg} ${cfg.border} ring-1 ${cfg.color.replace('text-', 'ring-')}-300`
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                      >
                        <div className={`text-xs font-semibold ${active ? cfg.color : 'text-gray-700'}`}>{cfg.label}</div>
                        <div className={`text-[10px] mt-0.5 ${active ? 'text-gray-500' : 'text-gray-400'}`}>{cfg.desc}</div>
                        {active && (
                          <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-current opacity-60" />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                  <ImageIcon className="w-3 h-3" /> 商品图片
                </label>
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                    dragOver
                      ? 'border-indigo-400 bg-indigo-50'
                      : image
                      ? 'border-green-300 bg-green-50/50'
                      : 'border-gray-200 bg-gray-50/50 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => { const file = e.target.files?.[0]; if (file) handleImageUpload(file) }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {image ? (
                    <div className="relative inline-block">
                      <img src={image} alt="preview" className="h-24 w-auto rounded-lg object-cover shadow-sm" />
                      <div className="mt-2 text-xs text-green-600 font-medium">点击或拖拽更换图片</div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Upload className="w-6 h-6 text-gray-400 mx-auto" />
                      <div className="text-xs text-gray-500">点击上传或拖拽图片到此处</div>
                      <div className="text-[10px] text-gray-400">支持 JPG、PNG、WEBP</div>
                    </div>
                  )}
                </div>
              </div>

              {image && (
                <button
                  onClick={() => setShowImageAnalysis(true)}
                  className="w-full px-3 py-2 rounded-lg text-xs font-medium text-teal-600 bg-teal-50 hover:bg-teal-100 border border-teal-200 transition-all flex items-center justify-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5" />
                  AI 分析图片，自动填充商品信息
                </button>
              )}

              <div className="space-y-2.5">
                {/* Primary action */}
                <button
                  onClick={handleGenerateDraft}
                  disabled={!form.productName || isGenerating}
                  className={`w-full py-3 rounded-xl text-sm font-semibold text-white shadow-sm transition-all flex items-center justify-center gap-2 ${
                    form.productName && !isGenerating
                      ? 'bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 hover:shadow-md active:scale-[0.98]'
                      : 'bg-gray-300 cursor-not-allowed'
                  }`}
                >
                  {isGenerating ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> 生成中...</>
                  ) : (
                    <><Sparkles className="w-4 h-4" /> 生成草稿</>
                  )}
                </button>

                {/* Secondary actions */}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setShowAICopyModal(true)}
                    disabled={!form.productName}
                    className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                      form.productName
                        ? 'text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200'
                        : 'text-gray-400 bg-gray-50 border border-gray-200 cursor-not-allowed'
                    }`}
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    AI 文案
                  </button>
                  <button
                    onClick={handleFillExample}
                    className="px-3 py-2 rounded-lg text-xs font-medium text-amber-600 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-all flex items-center gap-1.5"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    快速示例
                  </button>
                  {materials.length > 0 && (
                    <button
                      onClick={() => setShowMaterialPicker(true)}
                      className="px-3 py-2 rounded-lg text-xs font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-all flex items-center gap-1.5"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      从素材库加载
                    </button>
                  )}
                  <button
                    onClick={handleSaveToMaterial}
                    disabled={!form.productName}
                    className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                      form.productName
                        ? 'text-amber-600 bg-amber-50 hover:bg-amber-100 border border-amber-200'
                        : 'text-gray-400 bg-gray-50 border border-gray-200 cursor-not-allowed'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    保存到素材库
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Result Preview */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sm:p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <h2 className="text-sm font-semibold text-gray-800">生成结果预览</h2>
              </div>
              {result && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleCopyAll}
                    className={`text-xs font-medium flex items-center gap-1 px-2.5 py-1.5 rounded-lg transition-colors ${
                      copiedField === 'copy-all'
                        ? 'text-green-600 bg-green-50'
                        : 'text-gray-500 hover:text-indigo-600 hover:bg-indigo-50'
                    }`}
                  >
                    {copiedField === 'copy-all' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedField === 'copy-all' ? '已复制' : '复制全部'}
                  </button>
                  <button
                    onClick={doSaveAsTemplate}
                    className="text-xs font-medium flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-amber-600 hover:text-amber-700 hover:bg-amber-50 transition-colors"
                  >
                    <Bookmark className="w-3 h-3" /> 收藏为模板
                  </button>
                  <button
                    onClick={handleGenerateDraft}
                    disabled={isGenerating}
                    className={`text-xs font-medium flex items-center gap-1 px-2.5 py-1.5 rounded-lg transition-colors ${
                      isGenerating
                        ? 'text-gray-400 cursor-not-allowed'
                        : 'text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50'
                    }`}
                  >
                    <RefreshCw className={`w-3 h-3 ${isGenerating ? 'animate-spin' : ''}`} />
                    {isGenerating ? '生成中...' : '重新生成'}
                  </button>
                </div>
              )}
            </div>

            {isGenerating ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="relative mb-5">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center">
                    <Loader2 className="w-7 h-7 text-indigo-500 animate-spin" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white flex items-center justify-center shadow-sm">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                  </div>
                </div>
                <div className="text-sm font-medium text-gray-700">DeepSeek AI 正在生成中...</div>
                <div className="text-xs text-gray-400 mt-1">正在分析商品信息并生成文案素材</div>
                <div className="mt-5 w-48 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full animate-[shimmer_2s_ease-in-out_infinite]" style={{ width: '60%' }} />
                </div>
              </div>
            ) : generateError ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6 text-red-400" />
                </div>
                <div className="text-sm font-medium text-red-600 mb-1">生成失败</div>
                <div className="text-xs text-gray-400 mb-4">{generateError}</div>
                <button
                  onClick={handleGenerateDraft}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors"
                >
                  重新生成
                </button>
              </div>
            ) : !result ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
                  <Sparkles className="w-7 h-7 text-gray-300" />
                </div>
                <div className="text-sm text-gray-500">填写左侧商品信息，点击「生成草稿」</div>
                <div className="text-xs text-gray-400 mt-1">即可预览主图效果与文案内容</div>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Main Image Preview Card */}
                <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                  <div className="relative aspect-[4/3] sm:aspect-[16/10] bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center overflow-hidden">
                    {image ? (
                      <img src={image} alt="product" className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center text-gray-300">
                        <ImageIcon className="w-12 h-12 mb-2" />
                        <span className="text-xs">商品主图占位</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3">
                      <span className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-bold text-white ${
                        form.style === '促销转化' ? 'bg-red-500'
                          : form.style === '高端质感' ? 'bg-purple-500'
                          : form.style === '活泼种草' ? 'bg-pink-500'
                          : 'bg-blue-500'
                      }`}>
                        {form.promotion || '热卖推荐'}
                      </span>
                    </div>
                    {form.price && (
                      <div className="absolute top-3 right-3">
                        <span className="inline-block px-2.5 py-1 rounded-md text-xs font-bold text-white bg-black/40 backdrop-blur-sm">
                          {form.price}
                        </span>
                      </div>
                    )}
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h3 className="text-white font-bold text-base sm:text-lg leading-tight drop-shadow-md">{form.productName}</h3>
                      <p className="text-white/90 text-xs mt-1 drop-shadow">
                        {form.sellingPoints.split(/\n|，|,/)[0] || '品质之选'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Copy sections */}
                <div className="space-y-3">
                  <CopySection label="推荐商品标题" text={result.title} field="title" copiedField={copiedField} onCopy={handleCopy} onCollect={handlePartialCollect} />
                  <CopySection label="核心卖点文案" text={result.sellingCopy} field="sellingCopy" copiedField={copiedField} onCopy={handleCopy} onCollect={handlePartialCollect} />
                  <CopySection label="短促销文案" text={result.shortPromo} field="shortPromo" copiedField={copiedField} onCopy={handleCopy} onCollect={handlePartialCollect} />
                  <CopySection label="详情页介绍文案" text={result.detailDesc} field="detailDesc" copiedField={copiedField} onCopy={handleCopy} onCollect={handlePartialCollect} multiline />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
      <SaveTemplateModal
        open={showSaveModal}
        title={partialSaveField ? '收藏片段' : '收藏为模板'}
        initialName={form.productName}
        initialStore={settings.defaultBrand}
        onConfirm={handleModalConfirm}
        onCancel={() => { setShowSaveModal(false); setPartialSaveField(null) }}
      />
      <MaterialPickerModal
        open={showMaterialPicker}
        materials={materials}
        onSelect={handleLoadMaterial}
        onCancel={() => setShowMaterialPicker(false)}
      />
      <AICopyModal
        open={showAICopyModal}
        formData={form}
        onCancel={() => setShowAICopyModal(false)}
      />
      <ImageAnalysisModal
        open={showImageAnalysis}
        image={image}
        onApply={handleApplyAnalysis}
        onCancel={() => setShowImageAnalysis(false)}
      />
    </>
  )
}
