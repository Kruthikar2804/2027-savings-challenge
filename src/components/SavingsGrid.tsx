import { Check, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  buildGridRows,
  CHALLENGE_MAX,
  CHALLENGE_MIN,
  filterChallengeNumbers,
  formatRupees,
  generateChallengeNumbers,
  type SavingsFilter,
} from '../lib/savings'

interface SavingsGridProps {
  completedSet: ReadonlySet<number>
  busyNumber: number | null
  recentlySavedNumber: number | null
  onSelectNumber: (num: number, isCompleted: boolean) => void
}

const FILTERS: { value: SavingsFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'pending', label: 'Pending' },
]

export function SavingsGrid({
  completedSet,
  busyNumber,
  recentlySavedNumber,
  onSelectNumber,
}: SavingsGridProps) {
  const [filter, setFilter] = useState<SavingsFilter>('all')
  const [searchValue, setSearchValue] = useState('')
  const [searchError, setSearchError] = useState<string | null>(null)
  const [highlightedNumber, setHighlightedNumber] = useState<number | null>(null)
  const [pendingScrollTarget, setPendingScrollTarget] = useState<number | null>(null)

  const cellRefs = useRef<Map<number, HTMLButtonElement>>(new Map())

  // Generated strictly in code: 365 down to 1
  const allNumbers = useMemo(() => generateChallengeNumbers(), [])

  const filteredNumbers = useMemo(
    () => filterChallengeNumbers(allNumbers, completedSet, filter),
    [allNumbers, completedSet, filter],
  )

  const rows = useMemo(() => buildGridRows(filteredNumbers), [filteredNumbers])

  const counts = useMemo(
    () => ({
      all: allNumbers.length,
      completed: completedSet.size,
      pending: allNumbers.length - completedSet.size,
    }),
    [allNumbers.length, completedSet.size],
  )

  // Scroll smoothly and highlight after React renders the cell (e.g., if filter switched to All)
  useEffect(() => {
    if (pendingScrollTarget === null) return
    const btn = cellRefs.current.get(pendingScrollTarget)
    if (!btn) return

    btn.scrollIntoView({ behavior: 'smooth', block: 'center' })
    btn.focus({ preventScroll: true })
    setHighlightedNumber(pendingScrollTarget)
    setPendingScrollTarget(null)

    const timer = window.setTimeout(() => {
      setHighlightedNumber((current) => (current === Number(btn.dataset.num) ? null : current))
    }, 3200)

    return () => window.clearTimeout(timer)
  }, [pendingScrollTarget, filter])

  // Clear highlight automatically after 3.2s
  useEffect(() => {
    if (highlightedNumber === null) return
    const timer = window.setTimeout(() => setHighlightedNumber(null), 3200)
    return () => window.clearTimeout(timer)
  }, [highlightedNumber])

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault()
    setSearchError(null)
    const trimmed = searchValue.trim()
    if (!trimmed) {
      setHighlightedNumber(null)
      return
    }
    const parsed = Number(trimmed)
    if (!Number.isInteger(parsed) || parsed < CHALLENGE_MIN || parsed > CHALLENGE_MAX) {
      setSearchError(`Enter a whole number from ${CHALLENGE_MIN} to ${CHALLENGE_MAX}.`)
      return
    }
    if (filter !== 'all') {
      setFilter('all')
    }
    setPendingScrollTarget(parsed)
  }

  return (
    <section
      aria-label="365-day savings grid"
      className="card-surface rounded-3xl p-2.5 sm:p-5 lg:p-6"
    >
      {/* Controls bar */}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Filter pills */}
        <div
          role="group"
          aria-label="Filter savings numbers"
          className="grid grid-cols-3 gap-1 rounded-2xl border border-border bg-surface p-1 md:inline-flex"
        >
          {FILTERS.map(({ value, label }) => {
            const active = filter === value
            return (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                aria-pressed={active}
                className={`inline-flex items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-xs font-extrabold transition sm:px-3.5 ${
                  active
                    ? 'bg-primary text-primary-text shadow-xs'
                    : 'text-text-muted hover:bg-surface-hover hover:text-text'
                }`}
              >
                <span>{label}</span>
                <span
                  className={`tabular-nums text-[11px] ${
                    active ? 'opacity-90' : 'text-text-muted/80'
                  }`}
                >
                  ({counts[value]})
                </span>
              </button>
            )
          })}
        </div>

        {/* Search box */}
        <form onSubmit={handleSearchSubmit} className="w-full md:w-auto" noValidate>
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1 md:w-56">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                aria-hidden="true"
              />
              <input
                type="number"
                inputMode="numeric"
                min={CHALLENGE_MIN}
                max={CHALLENGE_MAX}
                value={searchValue}
                onChange={(e) => {
                  setSearchValue(e.target.value)
                  if (searchError) setSearchError(null)
                }}
                placeholder="Find number (1–365)"
                aria-label="Search for a challenge number between 1 and 365"
                className="w-full rounded-2xl border border-border-strong bg-surface-elevated py-2 pl-9 pr-8 text-xs font-bold text-text placeholder:text-text-muted/75 focus:border-primary focus:outline-none sm:text-sm"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchValue('')
                    setSearchError(null)
                    setHighlightedNumber(null)
                  }}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1 text-text-muted hover:text-text"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="shrink-0 rounded-2xl bg-primary px-3.5 py-2 text-xs font-extrabold text-primary-text transition hover:bg-primary-hover sm:text-sm"
            >
              Find
            </button>
          </div>
          {searchError && (
            <p role="alert" className="mt-1 pl-1 text-xs font-bold text-danger">
              {searchError}
            </p>
          )}
        </form>
      </div>

      {/* Legend */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] font-bold text-text-muted sm:text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-3.5 w-3.5 rounded-md border border-border-strong bg-surface-elevated"
              aria-hidden="true"
            />
            <span>Pending</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-md bg-primary text-primary-text"
              aria-hidden="true"
            >
              <Check className="h-2.5 w-2.5 stroke-[3.5]" />
            </span>
            <span>Completed</span>
          </span>
        </div>
        <span>Tap any number to save or undo</span>
      </div>

      {/* Grid body */}
      {filteredNumbers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong bg-surface px-4 py-12 text-center">
          <p className="text-base font-extrabold text-text">
            {filter === 'completed'
              ? 'No completed numbers yet.'
              : 'Every single number is completed!'}
          </p>
          <p className="mt-1 text-xs font-semibold text-text-muted">
            {filter === 'completed'
              ? 'Switch back to All and tap your first rupee amount to start.'
              : 'Amazing job completing all 365 days!'}
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="mt-4 rounded-2xl bg-primary px-4 py-2 text-xs font-extrabold text-primary-text transition hover:bg-primary-hover"
          >
            Show All 365 Numbers
          </button>
        </div>
      ) : (
        <div className="savings-grid-10" role="grid" aria-label="Savings amounts from 365 down to 1">
          {rows.map((row, rowIndex) =>
            row.map((num, colIndex) => {
              if (num === null) {
                return (
                  <div
                    key={`empty-${rowIndex}-${colIndex}`}
                    aria-hidden="true"
                    className="min-h-[38px] rounded-lg border border-dashed border-border/50 bg-surface/40 sm:min-h-[48px] sm:rounded-xl lg:min-h-[54px]"
                  />
                )
              }

              const isCompleted = completedSet.has(num)
              const isBusy = busyNumber === num
              const isHighlighted = highlightedNumber === num
              const isRecent = recentlySavedNumber === num

              return (
                <button
                  key={num}
                  ref={(el) => {
                    if (el) cellRefs.current.set(num, el)
                    else cellRefs.current.delete(num)
                  }}
                  data-num={num}
                  type="button"
                  disabled={isBusy}
                  onClick={() => onSelectNumber(num, isCompleted)}
                  aria-pressed={isCompleted}
                  aria-label={`${formatRupees(num)} — ${isCompleted ? 'completed. Click to undo.' : 'pending. Click to mark saved.'}`}
                  className={`flex min-h-[38px] w-full flex-col items-center justify-center rounded-lg px-0 py-0.5 text-[11px] font-extrabold leading-none tabular-nums transition select-none sm:min-h-[48px] sm:rounded-xl sm:text-sm lg:min-h-[54px] lg:text-base ${
                    isCompleted
                      ? 'bg-primary text-primary-text shadow-xs hover:bg-primary-hover'
                      : 'border border-border-strong bg-surface-elevated text-text hover:border-primary hover:bg-accent-soft'
                  } ${isHighlighted ? 'animate-highlight-pulse ring-2 ring-gold' : ''} ${
                    isRecent ? 'animate-cell-save' : ''
                  } ${isBusy ? 'opacity-70' : ''}`}
                >
                  <span>{num}</span>
                  {isCompleted ? (
                    <Check
                      className="mt-0.5 h-2.5 w-2.5 shrink-0 stroke-[3.5] sm:h-3 sm:w-3"
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="mt-0.5 h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden="true" />
                  )}
                </button>
              )
            }),
          )}
        </div>
      )}
    </section>
  )
}
