import { Sparkles } from 'lucide-react'
import { formatRupees, getMotivationalLine, type SavingsStats } from '../lib/savings'
import { CoinIcon, LeafIcon } from './DecorativeAccents'
import { PiggyBankSvg } from './PiggyBankSvg'
import { SavingsJarSvg } from './SavingsJarSvg'

interface ProgressSummaryProps {
  userName: string
  stats: SavingsStats
  onOpenCelebration?: () => void
}

export function ProgressSummary({ userName, stats, onOpenCelebration }: ProgressSummaryProps) {
  const formattedPct =
    stats.percentage === 0
      ? '0%'
      : stats.percentage === 100
        ? '100%'
        : `${stats.percentage.toFixed(1)}%`

  const motivational = getMotivationalLine(stats.completedCount)

  return (
    <section
      aria-label="Savings progress overview"
      className="card-hero rounded-3xl p-4 sm:p-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Greeting + title */}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-accent-soft px-2.5 py-0.5 text-[11px] font-extrabold text-primary">
              <LeafIcon className="h-3.5 w-3.5" />
              <span>Welcome, {userName}</span>
            </span>
            {stats.isAllComplete && onOpenCelebration && (
              <button
                type="button"
                onClick={onOpenCelebration}
                className="inline-flex items-center gap-1 rounded-full border border-gold-border bg-gold-soft px-2.5 py-0.5 text-[11px] font-black text-text transition hover:opacity-90"
              >
                <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span>View Celebration</span>
              </button>
            )}
          </div>

          <h1 className="text-xl font-black leading-tight tracking-tight text-text sm:text-2xl lg:text-3xl">
            My 2027 Savings Challenge
          </h1>
          <p className="text-xs font-semibold text-text-muted sm:text-sm">{motivational}</p>

          {/* Progress bar */}
          <div className="pt-1">
            <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold">
              <span className="text-text">Progress</span>
              <span className="text-primary tabular-nums">{formattedPct}</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={Math.round(stats.percentage)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Savings progress ${formattedPct}`}
              className="h-3 w-full overflow-hidden rounded-full border border-border bg-surface"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary via-accent to-primary transition-all duration-500 ease-out"
                style={{ width: `${Math.min(100, Math.max(0, stats.percentage))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Cute piggy bank & filling jar */}
        <div className="flex shrink-0 items-end justify-center gap-2 sm:gap-3 lg:justify-end">
          <PiggyBankSvg
            className="h-18 w-22 sm:h-22 sm:w-26"
            mood={stats.isAllComplete ? 'celebrate' : 'happy'}
          />
          <SavingsJarSvg percentage={stats.percentage} className="h-24 w-20 sm:h-28 sm:w-23" />
        </div>
      </div>

      {/* Stats row — compact, scannable, Indian rupee format */}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-border bg-surface-elevated px-3 py-2.5">
          <p className="text-[11px] font-bold text-text-muted">Total Possible</p>
          <p className="mt-0.5 text-sm font-black text-text tabular-nums sm:text-base">
            {formatRupees(stats.totalPossible)}
          </p>
        </div>

        <div className="rounded-2xl border border-border-strong bg-accent-soft px-3 py-2.5">
          <p className="flex items-center gap-1 text-[11px] font-bold text-primary">
            <CoinIcon className="h-3.5 w-3.5 shrink-0" />
            <span>Total Saved</span>
          </p>
          <p className="mt-0.5 text-sm font-black text-primary tabular-nums sm:text-base">
            {formatRupees(stats.totalSaved)}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface-elevated px-3 py-2.5">
          <p className="text-[11px] font-bold text-text-muted">Remaining</p>
          <p className="mt-0.5 text-sm font-black text-text tabular-nums sm:text-base">
            {formatRupees(stats.remainingAmount)}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface-elevated px-3 py-2.5">
          <p className="text-[11px] font-bold text-text-muted">Completed</p>
          <p className="mt-0.5 text-sm font-black text-primary tabular-nums sm:text-base">
            {stats.completedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface-elevated px-3 py-2.5">
          <p className="text-[11px] font-bold text-text-muted">Remaining Days</p>
          <p className="mt-0.5 text-sm font-black text-text tabular-nums sm:text-base">
            {stats.remainingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-gold-border bg-gold-soft px-3 py-2.5">
          <p className="text-[11px] font-bold text-text-muted">Percentage</p>
          <p className="mt-0.5 text-sm font-black text-text tabular-nums sm:text-base">
            {formattedPct}
          </p>
        </div>
      </div>
    </section>
  )
}
