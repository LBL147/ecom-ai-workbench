import { useState } from 'react'
import { Settings as SettingsIcon, Palette, Megaphone, Package, Trash2, Database } from 'lucide-react'
import { useAppContext } from '../context'
import { STYLE_CONFIG } from '../generate'
import { Style } from '../types'

export function Settings() {
  const { settings, updateSettings, clearHistory, clearAllData } = useAppContext()
  const [showClearHistory, setShowClearHistory] = useState(false)
  const [showClearAll, setShowClearAll] = useState(false)

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-5">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-6">
          <SettingsIcon className="w-4 h-4 text-gray-500" />
          <h2 className="text-sm font-semibold text-gray-800">默认设置</h2>
        </div>

        <div className="space-y-6">
          {/* Default Brand */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
              <Package className="w-3 h-3" /> 默认品牌名
            </label>
            <input
              type="text"
              value={settings.defaultBrand}
              onChange={(e) => updateSettings({ defaultBrand: e.target.value })}
              placeholder="例如：云朵衣橱"
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
            />
            <p className="text-[11px] text-gray-400">填写后新建商品时会自动带上品牌名</p>
          </div>

          {/* Default Promotion */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
              <Megaphone className="w-3 h-3" /> 默认促销信息
            </label>
            <input
              type="text"
              value={settings.defaultPromotion}
              onChange={(e) => updateSettings({ defaultPromotion: e.target.value })}
              placeholder="例如：限时8折"
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
            />
            <p className="text-[11px] text-gray-400">填写后生成文案时会自动使用该促销信息</p>
          </div>

          {/* Default Style */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
              <Palette className="w-3 h-3" /> 默认文案风格
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(STYLE_CONFIG) as Style[]).map((s) => {
                const cfg = STYLE_CONFIG[s]
                const active = settings.defaultStyle === s
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => updateSettings({ defaultStyle: s })}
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
            <p className="text-[11px] text-gray-400">新建工作台时默认选中该风格</p>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-6">
          <Database className="w-4 h-4 text-gray-500" />
          <h2 className="text-sm font-semibold text-gray-800">数据管理</h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-700">清空历史记录</div>
              <div className="text-[11px] text-gray-400 mt-0.5">删除所有生成历史，不影响模板和设置</div>
            </div>
            <button
              onClick={() => setShowClearHistory(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              清空历史
            </button>
          </div>

          <div className="border-t border-gray-100" />

          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-700">清空所有数据</div>
              <div className="text-[11px] text-gray-400 mt-0.5">删除所有模板、历史、设置，恢复初始状态</div>
            </div>
            <button
              onClick={() => setShowClearAll(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition-colors flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" /> 清空全部
            </button>
          </div>
        </div>
      </div>

      {/* Clear History Confirm */}
      {showClearHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowClearHistory(false)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full mx-4 p-6" onClick={(e) => e.stopPropagation()}>
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-sm font-semibold text-gray-800 mb-2">确认清空历史记录？</h3>
              <p className="text-xs text-gray-500 mb-6">此操作无法撤销，所有生成历史将被永久删除。</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowClearHistory(false)}
                  className="flex-1 px-4 py-2 rounded-xl text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={() => { clearHistory(); setShowClearHistory(false) }}
                  className="flex-1 px-4 py-2 rounded-xl text-sm font-medium text-white bg-red-500 hover:bg-red-600 transition-colors"
                >
                  确认清空
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Confirm */}
      {showClearAll && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowClearAll(false)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full mx-4 p-6" onClick={(e) => e.stopPropagation()}>
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-sm font-semibold text-gray-800 mb-2">确认清空所有数据？</h3>
              <p className="text-xs text-gray-500 mb-6">此操作无法撤销，所有模板、历史记录和设置将被永久删除。</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowClearAll(false)}
                  className="flex-1 px-4 py-2 rounded-xl text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={() => { clearAllData(); setShowClearAll(false) }}
                  className="flex-1 px-4 py-2 rounded-xl text-sm font-medium text-white bg-red-500 hover:bg-red-600 transition-colors"
                >
                  确认清空
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
