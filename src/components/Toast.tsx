import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import { useEffect } from 'react'

export interface ToastData {
  id: number
  type: 'success' | 'error'
  message: string
}

interface ToastProps {
  toast: ToastData | null
  onClose: () => void
}

export function Toast({ toast, onClose }: ToastProps) {
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(onClose, toast.type === 'error' ? 5200 : 3400)
    return () => window.clearTimeout(timer)
  }, [toast, onClose])

  if (!toast) return null

  const isSuccess = toast.type === 'success'

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 md:bottom-6"
      aria-live={isSuccess ? 'polite' : 'assertive'}
    >
      <div
        role={isSuccess ? 'status' : 'alert'}
        className={`pointer-events-auto flex max-w-md items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-extrabold shadow-lg animate-pop-in ${
          isSuccess
            ? 'border-border-strong bg-surface-elevated text-text'
            : 'border-danger-border bg-danger-bg text-danger'
        }`}
      >
        {isSuccess ? (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        ) : (
          <AlertCircle className="h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
        )}
        <span className="leading-snug">{toast.message}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="ml-1 rounded-lg p-1 text-text-muted transition hover:bg-surface-hover hover:text-text"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
