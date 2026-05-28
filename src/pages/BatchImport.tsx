import { useState, useCallback, useRef } from 'react'
import {
  Upload, FileSpreadsheet, ArrowRight, ArrowLeft, Check, Loader2,
  Download, Copy, ChevronDown, ChevronRight, Sparkles, X,
} from 'lucide-react'
import * as XLSX from 'xlsx'
import { FormData, ProductItem, Style } from '../types'
import { generateContent } from '../generate'
import { useAppContext } from '../context'

type Step = 'upload' | 'mapping' | 'preview' | 'generating' | 'results'

const FIELD_LABELS: Record<keyof FormData, string> = {
  productName: '商品名称',
  category: '商品类目',
  price: '商品价格',
  sellingPoints: '商品卖点',
  targetAudience: '目标人群',
  usageScenario: '使用场景',
  promotion: '促销信息',
  style: '文案风格',
  brand: '品牌',
  material: '材质',
  size: '尺寸',
  color: '颜色',
}

const FIELD_KEYS = Object.keys(FIELD_LABELS) as (keyof FormData)[]

const AUTO_DETECT: Record<string, keyof FormData> = {
  '商品名称': 'productName', '产品名': 'productName', '名称': 'productName', '商品': 'productName',
  '商品类目': 'category', '类目': 'category', '分类': 'category', '品类': 'category',
  '商品价格': 'price', '价格': 'price', '售价': 'price', '单价': 'price',
  '商品卖点': 'sellingPoints', '卖点': 'sellingPoints', '核心卖点': 'sellingPoints', '特点': 'sellingPoints',
  '目标人群': 'targetAudience', '人群': 'targetAudience', '受众': 'targetAudience', '适用人群': 'targetAudience',
  '使用场景': 'usageScenario', '场景': 'usageScenario',
  '促销信息': 'promotion', '促销': 'promotion', '优惠': 'promotion', '活动': 'promotion',
  '文案风格': 'style', '风格': 'style',
  '品牌': 'brand', '品牌名': 'brand',
  '材质': 'material', '面料': 'material', '材料': 'material',
  '尺寸': 'size', '规格': 'size', '尺码': 'size',
  '颜色': 'color', '色系': 'color', '色': 'color',
}

export function BatchImport() {
  const { showToast, addHistoryItem } = useAppContext()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [step, setStep] = useState<Step>('upload')
  const [headers, setHeaders] = useState<string[]>([])
  const [rawData, setRawData] = useState<Record<string, string>[]>([])
  const [mapping, setMapping] = useState<Record<string, keyof FormData>>({})
  const [items, setItems] = useState<ProductItem[]>([])
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [progress, setProgress] = useState(0)

  const handleFile = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: 'array' })
        const sheet = workbook.Sheets[workbook.SheetNames[0]]
        const json = XLSX.utils.sheet_to_json<Record<string, string>>(sheet)
        if (json.length === 0) {
          showToast('文件为空，请检查')
          return
        }
        const cols = Object.keys(json[0])
        setHeaders(cols)
        setRawData(json)

        // Auto-detect mapping
        const autoMap: Record<string, keyof FormData> = {}
        cols.forEach((col) => {
          const normalized = col.trim()
          if (AUTO_DETECT[normalized]) {
            autoMap[col] = AUTO_DETECT[normalized]
          }
        })
        setMapping(autoMap)
        setStep('mapping')
      } catch {
        showToast('文件解析失败，请检查格式')
      }
    }
    reader.readAsArrayBuffer(file)
  }, [showToast])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }, [handleFile])

  const buildItems = useCallback(() => {
    const mapped = rawData.map((row, i) => {
      const form: FormData = {
        productName: '', category: '', price: '', sellingPoints: '',
        targetAudience: '', usageScenario: '', promotion: '',
        style: '专业简洁', brand: '', material: '', size: '', color: '',
      }
      Object.entries(mapping).forEach(([col, field]) => {
        const val = row[col]?.trim() || ''
        if (field === 'style') {
          const validStyles: Style[] = ['专业简洁', '活泼种草', '高端质感', '促销转化']
          form.style = validStyles.includes(val as Style) ? (val as Style) : '专业简洁'
        } else {
          ;(form as unknown as Record<string, string>)[field] = val
        }
      })
      return {
        id: Date.now() + i,
        form,
        status: 'pending' as const,
      }
    }).filter(item => item.form.productName)
    setItems(mapped)
    setStep('preview')
  }, [rawData, mapping])

  const startGeneration = useCallback(() => {
    setStep('generating')
    setProgress(0)

    let index = 0
    const total = items.length

    const processNext = () => {
      if (index >= total) {
        setStep('results')
        showToast(`批量生成完成，共 ${total} 条`)
        return
      }

      setItems(prev => prev.map((item, i) =>
        i === index ? { ...item, status: 'generating' } : item
      ))

      setTimeout(() => {
        setItems(prev => {
          const updated = [...prev]
          const item = updated[index]
          if (item) {
            const result = generateContent(item.form, Date.now() + index)
            updated[index] = { ...item, result, status: 'done' }
            addHistoryItem({
              productName: item.form.productName,
              title: result.title,
              sellingCopy: result.sellingCopy,
              shortPromo: result.shortPromo,
              detailDesc: result.detailDesc,
            })
          }
          return updated
        })
        setProgress(((index + 1) / total) * 100)
        index++
        processNext()
      }, 500)
    }

    processNext()
  }, [items, addHistoryItem, showToast])

  const exportResults = useCallback(() => {
    const rows = items
      .filter(item => item.status === 'done' && item.result)
      .map(item => ({
        '商品名称': item.form.productName,
        '品牌': item.form.brand,
        '类目': item.form.category,
        '标题': item.result!.title,
        '卖点文案': item.result!.sellingCopy,
        '短促销': item.result!.shortPromo,
        '详情文案': item.result!.detailDesc,
      }))
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, '生成结果')
    XLSX.writeFile(wb, 'batch_results.xlsx')
    showToast('已导出 Excel 文件')
  }, [items, showToast])

  const copyAllTitles = useCallback(async () => {
    const titles = items
      .filter(item => item.result)
      .map(item => item.result!.title)
      .join('\n')
    try {
      await navigator.clipboard.writeText(titles)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = titles
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    showToast('已复制所有标题')
  }, [items, showToast])

  const resetAll = useCallback(() => {
    setStep('upload')
    setHeaders([])
    setRawData([])
    setMapping({})
    setItems([])
    setProgress(0)
    setExpandedId(null)
  }, [])

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-5">
          <FileSpreadsheet className="w-4 h-4 text-indigo-500" />
          <h2 className="text-sm font-semibold text-gray-800">批量导入</h2>
          {step !== 'upload' && (
            <button onClick={resetAll} className="ml-auto text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1">
              <X className="w-3 h-3" /> 重新开始
            </button>
          )}
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6 text-[11px]">
          {(['upload', 'mapping', 'preview', 'generating', 'results'] as Step[]).map((s, i) => {
            const labels = ['上传文件', '列映射', '预览数据', '生成中', '生成结果']
            const isActive = s === step
            const isPast = ['upload', 'mapping', 'preview', 'generating', 'results'].indexOf(step) > i
            return (
              <div key={s} className="flex items-center gap-2">
                {i > 0 && <ArrowRight className="w-3 h-3 text-gray-300" />}
                <span className={`flex items-center gap-1 ${isActive ? 'text-indigo-600 font-semibold' : isPast ? 'text-green-600' : 'text-gray-400'}`}>
                  {isPast ? <Check className="w-3 h-3" /> : null}
                  {labels[i]}
                </span>
              </div>
            )
          })}
        </div>

        {/* Upload Step */}
        {step === 'upload' && (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
              dragOver ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 bg-gray-50/50 hover:border-gray-300'
            }`}
          >
            <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" onChange={handleFileInput} className="hidden" />
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-3" />
            <div className="text-sm text-gray-600 font-medium">点击上传或拖拽 Excel / CSV 文件</div>
            <div className="text-xs text-gray-400 mt-1">支持 .xlsx、.xls、.csv 格式</div>
          </div>
        )}

        {/* Mapping Step */}
        {step === 'mapping' && (
          <div className="space-y-4">
            <div className="text-xs text-gray-500 mb-2">
              检测到 <span className="font-semibold text-gray-700">{rawData.length}</span> 条数据，
              <span className="font-semibold text-gray-700">{headers.length}</span> 列。
              请将 Excel 列名映射到商品字段：
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FIELD_KEYS.map((field) => (
                <div key={field} className="flex items-center gap-2">
                  <label className="text-xs text-gray-600 w-20 shrink-0 text-right">{FIELD_LABELS[field]}</label>
                  <select
                    value={mapping[headers.find(h => mapping[h] === field) || ''] || ''}
                    onChange={(e) => {
                      const newMap = { ...mapping }
                      // Remove old mapping for this field
                      Object.keys(newMap).forEach(k => { if (newMap[k] === field) delete newMap[k] })
                      // Remove old mapping for this column
                      if (e.target.value) delete newMap[e.target.value]
                      // Set new mapping
                      if (e.target.value) newMap[e.target.value] = field
                      setMapping(newMap)
                    }}
                    className="flex-1 px-2 py-1.5 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none text-gray-700"
                  >
                    <option value="">-- 不映射 --</option>
                    {headers.map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            {/* Preview */}
            {rawData.length > 0 && (
              <div className="mt-4">
                <div className="text-xs font-medium text-gray-500 mb-2">数据预览（前 3 行）：</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-gray-50">
                        {headers.map((h) => (
                          <th key={h} className="px-2 py-1.5 text-left font-medium text-gray-500 border-b border-gray-100">
                            {h}
                            {mapping[h] && <span className="ml-1 text-indigo-500">→{FIELD_LABELS[mapping[h]]}</span>}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rawData.slice(0, 3).map((row, i) => (
                        <tr key={i} className="border-b border-gray-50">
                          {headers.map((h) => (
                            <td key={h} className="px-2 py-1.5 text-gray-600 max-w-[120px] truncate">{row[h]}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button onClick={() => setStep('upload')} className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all flex items-center gap-1">
                <ArrowLeft className="w-3 h-3" /> 返回
              </button>
              <button onClick={buildItems} className="flex-1 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 transition-all flex items-center justify-center gap-2">
                下一步 <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* Preview Step */}
        {step === 'preview' && (
          <div className="space-y-4">
            <div className="text-xs text-gray-500">
              共 <span className="font-semibold text-gray-700">{items.length}</span> 条有效数据（已过滤无商品名称的行）
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-2 py-1.5 text-left font-medium text-gray-500 border-b border-gray-100">商品名称</th>
                    <th className="px-2 py-1.5 text-left font-medium text-gray-500 border-b border-gray-100">类目</th>
                    <th className="px-2 py-1.5 text-left font-medium text-gray-500 border-b border-gray-100">价格</th>
                    <th className="px-2 py-1.5 text-left font-medium text-gray-500 border-b border-gray-100">品牌</th>
                    <th className="px-2 py-1.5 text-left font-medium text-gray-500 border-b border-gray-100">卖点</th>
                  </tr>
                </thead>
                <tbody>
                  {items.slice(0, 10).map((item) => (
                    <tr key={item.id} className="border-b border-gray-50">
                      <td className="px-2 py-1.5 text-gray-800 font-medium">{item.form.productName}</td>
                      <td className="px-2 py-1.5 text-gray-600">{item.form.category}</td>
                      <td className="px-2 py-1.5 text-gray-600">{item.form.price}</td>
                      <td className="px-2 py-1.5 text-gray-600">{item.form.brand}</td>
                      <td className="px-2 py-1.5 text-gray-600 max-w-[200px] truncate">{item.form.sellingPoints.split(/\n|，|,/)[0]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {items.length > 10 && (
              <div className="text-[11px] text-gray-400 text-center">...还有 {items.length - 10} 条数据</div>
            )}

            <div className="flex gap-2 pt-2">
              <button onClick={() => setStep('mapping')} className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all flex items-center gap-1">
                <ArrowLeft className="w-3 h-3" /> 返回
              </button>
              <button onClick={startGeneration} className="flex-1 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 transition-all flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4" /> 开始批量生成
              </button>
            </div>
          </div>
        )}

        {/* Generating Step */}
        {step === 'generating' && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="relative mb-5">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center">
                <Loader2 className="w-7 h-7 text-indigo-500 animate-spin" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white flex items-center justify-center shadow-sm">
                <Sparkles className="w-3 h-3 text-amber-400" />
              </div>
            </div>
            <div className="text-sm font-medium text-gray-700">正在批量生成中...</div>
            <div className="text-xs text-gray-400 mt-1">
              已完成 {items.filter(i => i.status === 'done').length} / {items.length}
            </div>
            <div className="mt-5 w-64 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Results Step */}
        {step === 'results' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-500">
                共生成 <span className="font-semibold text-gray-700">{items.filter(i => i.status === 'done').length}</span> 条结果
              </div>
              <div className="flex gap-2">
                <button onClick={copyAllTitles} className="text-xs font-medium flex items-center gap-1 px-3 py-1.5 rounded-lg text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">
                  <Copy className="w-3 h-3" /> 复制全部标题
                </button>
                <button onClick={exportResults} className="text-xs font-medium flex items-center gap-1 px-3 py-1.5 rounded-lg text-white bg-indigo-500 hover:bg-indigo-600 transition-colors">
                  <Download className="w-3 h-3" /> 导出 Excel
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {items.map((item) => (
                <div key={item.id} className="border border-gray-100 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors"
                  >
                    {expandedId === item.id ? <ChevronDown className="w-3.5 h-3.5 text-gray-400 shrink-0" /> : <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />}
                    <span className="text-sm font-medium text-gray-800 flex-1 truncate">{item.form.productName}</span>
                    {item.status === 'done' && item.result && (
                      <span className="text-xs text-gray-500 truncate max-w-[300px]">{item.result.title}</span>
                    )}
                    {item.status === 'generating' && (
                      <Loader2 className="w-3.5 h-3.5 text-indigo-500 animate-spin" />
                    )}
                  </button>

                  {expandedId === item.id && item.result && (
                    <div className="px-4 pb-4 pt-1 border-t border-gray-50 space-y-2">
                      <div>
                        <div className="text-[11px] font-semibold text-gray-400 uppercase mb-1">标题</div>
                        <div className="text-sm text-gray-800">{item.result.title}</div>
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold text-gray-400 uppercase mb-1">卖点文案</div>
                        <div className="text-sm text-gray-700">{item.result.sellingCopy}</div>
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold text-gray-400 uppercase mb-1">短促销</div>
                        <div className="text-sm text-orange-600">{item.result.shortPromo}</div>
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold text-gray-400 uppercase mb-1">详情文案</div>
                        <div className="text-sm text-gray-600 whitespace-pre-wrap">{item.result.detailDesc}</div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
