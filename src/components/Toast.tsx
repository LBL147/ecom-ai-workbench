import { Check, AlertCircle, RefreshCw } from 'lucide-react'

interface ToastProps {
  message: string | null
  type?: 'success' | 'error'
  onRetry?: () => void
}

export function Toast({ message, type = 'success', onRetry }: ToastProps) {
  if (!message) return null
  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-[slideDown_0.3s_ease-out]">
      <div className={`flex items-center gap-2 px-4 py-2.5 text-white text-sm font-medium rounded-xl shadow-lg ${
        type === 'error' ? 'bg-red-600' : 'bg-gray-900'
      }`}>
        {type === 'error' ? (
          <AlertCircle className="w-4 h-4 text-red-200 shrink-0" />
        ) : (
          <Check className="w-4 h-4 text-green-400 shrink-0" />
        )}
        <span>{message}</span>
        {type === 'error' && onRetry && (
          <button
            onClick={onRetry}
            className="ml-2 flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-white/20 hover:bg-white/30 rounded-md transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            重试
          </button>
        )}
      </div>
    </div>
  )
}
