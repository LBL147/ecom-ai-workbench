import { Copy, Check, Bookmark } from 'lucide-react'

interface CopySectionProps {
  label: string
  text: string
  field: string
  copiedField: string | null
  onCopy: (text: string, field: string) => void
  onCollect?: (field: string, text: string) => void
  multiline?: boolean
}

export function CopySection({ label, text, field, copiedField, onCopy, onCollect, multiline }: CopySectionProps) {
  const isCopied = copiedField === field
  return (
    <div className="group relative bg-gray-50 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-gray-100">
        <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">{label}</span>
        <div className="flex items-center gap-1">
          {onCollect && (
            <button
              onClick={() => onCollect(field, text)}
              className="flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-md text-amber-400 hover:text-amber-600 hover:bg-amber-50 transition-all"
            >
              <Bookmark className="w-3 h-3" /> 收藏
            </button>
          )}
          <button
            onClick={() => onCopy(text, field)}
            className={`flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-md transition-all ${
              isCopied
                ? 'text-green-600 bg-green-50'
                : 'text-gray-400 hover:text-indigo-600 hover:bg-indigo-50'
            }`}
          >
            {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            {isCopied ? '已复制' : '复制'}
          </button>
        </div>
      </div>
      <div className={`px-3.5 py-3 text-sm text-gray-800 leading-relaxed whitespace-pre-wrap ${multiline ? '' : ''}`}>
        {text}
      </div>
    </div>
  )
}
