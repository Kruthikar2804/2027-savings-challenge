import { Sparkles, X } from 'lucide-react'
import { useEffect } from 'react'
import { formatRupees, TOTAL_POSSIBLE_AMOUNT } from '../lib/savings'
import { PiggyBankSvg } from './PiggyBankSvg'
import { SavingsJarSvg } from './SavingsJarSvg'

interface CelebrationModalProps {
  open: boolean
  userName: string
  onClose: () => void
}

// Green, mint, gold, and white only — zero pink or purple!
const CONFETTI_PIECES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 4) % 94}%`,
  delay: `${(i % 8) * 0.28}s`,
  duration: `${2.2 + (i % 5) * 0.35}s`,
  color: ['#1F7A3A', '#34B35A', '#3DDC6E', '#D99B1C', '#F6D273', '#9AEFB3'][i % 6],
  size: i % 3 === 0 ? 10 : 8,
}))

export function CelebrationModal({ open, userName, onClose }: CelebrationModalProps) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="celebration-title"
        className="card-hero relative w-full max-w-md overflow-hidden rounded-3xl p-7 text-center animate-pop-in"
      >
        {/* Confetti layer */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {CONFETTI_PIECES.map((piece) => (
            <span
              key={piece.id}
              className="animate-confetti absolute -top-3 rounded-sm"
              style={{
                left: piece.left,
                width: piece.size,
                height: piece.size * 0.65,
                backgroundColor: piece.color,
                animationDelay: piece.delay,
                animationDuration: piece.duration,
              }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close celebration modal"
          className="absolute right-4 top-4 z-10 rounded-xl p-1.5 text-text-muted transition hover:bg-surface-hover hover:text-text"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="relative z-10 space-y-4">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-gold-border bg-gold-soft px-3.5 py-1 text-xs font-black text-text">
            <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>365 / 365 COMPLETE!</span>
          </div>

          <div className="flex items-end justify-center gap-4 pt-1">
            <PiggyBankSvg className="h-24 w-28 animate-float-gentle" mood="celebrate" />
            <SavingsJarSvg percentage={100} className="h-28 w-24" />
          </div>

          <h2 id="celebration-title" className="text-2xl font-black tracking-tight text-text sm:text-3xl">
            Congratulations, {userName}!
          </h2>
          <p className="text-sm font-bold leading-relaxed text-text-muted">
            You completed every single day of the 2027 Savings Challenge and saved a grand total of{' '}
            <span className="font-black text-primary tabular-nums">
              {formatRupees(TOTAL_POSSIBLE_AMOUNT)}
            </span>
            ! Every rupee was earned with consistency.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-2xl bg-primary px-5 py-3 text-sm font-extrabold text-primary-text shadow-sm transition hover:bg-primary-hover"
          >
            Admire My Full Grid
          </button>
        </div>
      </div>
    </div>
  )
}
