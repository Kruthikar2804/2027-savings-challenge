import { Loader2, X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

interface ConfirmModalProps {
  open: boolean
  title: string
  description: ReactNode
  confirmLabel: string
  cancelLabel?: string
  variant?: 'primary' | 'danger'
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  variant = 'primary',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const confirmBtnRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => confirmBtnRef.current?.focus(), 20)
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) {
        onCancel()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, loading, onCancel])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onCancel()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        className="card-surface relative w-full max-w-sm rounded-3xl p-6 animate-pop-in"
      >
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          aria-label="Close confirmation dialog"
          className="absolute right-4 top-4 rounded-xl p-1.5 text-text-muted transition hover:bg-surface-hover hover:text-text disabled:opacity-50"
        >
          <X className="h-4.5 w-4.5" aria-hidden="true" />
        </button>

        <h2 id="confirm-modal-title" className="pr-8 text-xl font-black text-text">
          {title}
        </h2>
        <div className="mt-2 text-sm font-semibold leading-relaxed text-text-muted">
          {description}
        </div>

        <div className="mt-6 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 rounded-2xl border border-border-strong bg-surface px-4 py-2.5 text-sm font-extrabold text-text transition hover:bg-surface-hover disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            ref={confirmBtnRef}
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold shadow-sm transition disabled:opacity-65 ${
              variant === 'danger'
                ? 'border border-danger-border bg-danger-bg text-danger hover:opacity-90'
                : 'bg-primary text-primary-text hover:bg-primary-hover'
            }`}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
