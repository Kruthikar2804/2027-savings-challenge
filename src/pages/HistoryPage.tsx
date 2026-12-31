import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Download,
  History as HistoryIcon,
  Loader2,
  RefreshCw,
  RotateCcw,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Layout } from '../components/Layout'
import { Toast, type ToastData } from '../components/Toast'
import { useAuth } from '../context/AuthContext'
import { downloadHistoryCsv } from '../lib/csv'
import { formatLocalDate, formatLocalTime, formatRupees } from '../lib/savings'
import { supabase } from '../lib/supabase'
import type { SavingsAction, SavingsActivity } from '../types/database'

const PAGE_SIZE = 15

function ActionBadge({ action }: { action: SavingsAction }) {
  if (action === 'saved') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-border-strong bg-accent-soft px-2.5 py-0.5 text-xs font-extrabold text-primary">
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Saved</span>
      </span>
    )
  }
  if (action === 'undone') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-gold-border bg-gold-soft px-2.5 py-0.5 text-xs font-extrabold text-text">
        <ArrowDownLeft className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
        <span>Undone</span>
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-danger-border bg-danger-bg px-2.5 py-0.5 text-xs font-extrabold text-danger">
      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Reset</span>
    </span>
  )
}

export function HistoryPage() {
  const { user } = useAuth()
  const [rows, setRows] = useState<SavingsActivity[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)
  const [toast, setToast] = useState<ToastData | null>(null)

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))

  const loadHistory = useCallback(async () => {
    if (!supabase || !user) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)

    const from = (page - 1) * PAGE_SIZE
    const to = from + PAGE_SIZE - 1

    const { data, error: fetchError, count } = await supabase
      .from('savings_activity')
      .select('id, user_id, number, action, total_after, created_at', { count: 'exact' })
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, to)

    if (fetchError) {
      setError('Could not load your savings history. Please try again.')
      setLoading(false)
      return
    }

    setRows(data ?? [])
    setTotalCount(count ?? 0)
    setLoading(false)
  }, [user, page])

  useEffect(() => {
    void loadHistory()
  }, [loadHistory])

  async function handleExportCsv() {
    if (!supabase || !user || exporting) return
    setExporting(true)
    const { data, error: exportError } = await supabase
      .from('savings_activity')
      .select('id, user_id, number, action, total_after, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(10000)

    setExporting(false)

    if (exportError) {
      setToast({
        id: Date.now(),
        type: 'error',
        message: 'Failed to export history. Please try again.',
      })
      return
    }

    if (!data || data.length === 0) {
      setToast({
        id: Date.now(),
        type: 'error',
        message: 'No history records to export yet.',
      })
      return
    }

    downloadHistoryCsv(data)
    setToast({
      id: Date.now(),
      type: 'success',
      message: `Exported ${data.length} history ${data.length === 1 ? 'entry' : 'entries'} to CSV.`,
    })
  }

  return (
    <Layout>
      <div className="space-y-4 sm:space-y-5">
        <section className="card-hero flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-accent-soft px-3 py-0.5 text-xs font-extrabold text-primary">
              <HistoryIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Append-only ledger</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-text sm:text-3xl">
              Savings History
            </h1>
            <p className="text-xs font-semibold text-text-muted sm:text-sm">
              Every save, undo, and reset in your local time zone ({totalCount}{' '}
              {totalCount === 1 ? 'entry' : 'entries'}).
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleExportCsv()}
            disabled={exporting || totalCount === 0}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-2.5 text-sm font-extrabold text-primary-text shadow-sm transition hover:bg-primary-hover disabled:opacity-55"
          >
            {exporting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Export CSV</span>
          </button>
        </section>

        <section className="card-surface overflow-hidden rounded-3xl">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-primary" aria-hidden="true" />
              <p className="text-sm font-bold text-text-muted">Loading your activity log...</p>
            </div>
          ) : error ? (
            <div role="alert" className="flex flex-col items-center gap-3 px-6 py-12 text-center">
              <AlertCircle className="h-7 w-7 text-danger" aria-hidden="true" />
              <p className="text-sm font-extrabold text-text">{error}</p>
              <button
                type="button"
                onClick={() => void loadHistory()}
                className="inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-2 text-sm font-extrabold text-primary-text"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          ) : rows.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <HistoryIcon className="mx-auto mb-3 h-10 w-10 text-border-strong" aria-hidden="true" />
              <p className="text-base font-black text-text">No savings activity yet</p>
              <p className="mt-1 text-sm font-semibold text-text-muted">
                Tick off your first number on the challenge grid and it will show up right here.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-surface text-xs font-extrabold uppercase tracking-wide text-text-muted">
                      <th className="px-6 py-3.5">Amount</th>
                      <th className="px-6 py-3.5">Action</th>
                      <th className="px-6 py-3.5">Date</th>
                      <th className="px-6 py-3.5">Time</th>
                      <th className="px-6 py-3.5 text-right">Total After</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {rows.map((row) => (
                      <tr key={row.id} className="transition hover:bg-surface/60">
                        <td className="px-6 py-3.5 font-black text-text tabular-nums">
                          {row.action === 'reset' || row.number === null
                            ? 'All numbers'
                            : formatRupees(row.number)}
                        </td>
                        <td className="px-6 py-3.5">
                          <ActionBadge action={row.action} />
                        </td>
                        <td className="px-6 py-3.5 font-semibold text-text tabular-nums">
                          {formatLocalDate(row.created_at)}
                        </td>
                        <td className="px-6 py-3.5 font-semibold text-text-muted tabular-nums">
                          {formatLocalTime(row.created_at)}
                        </td>
                        <td className="px-6 py-3.5 text-right font-black text-primary tabular-nums">
                          {formatRupees(row.total_after)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="divide-y divide-border md:hidden">
                {rows.map((row) => (
                  <article key={row.id} className="flex flex-col gap-2 px-4 py-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-black text-text tabular-nums">
                        {row.action === 'reset' || row.number === null
                          ? 'All numbers'
                          : formatRupees(row.number)}
                      </span>
                      <ActionBadge action={row.action} />
                    </div>
                    <div className="flex items-center justify-between text-xs font-semibold text-text-muted">
                      <span className="tabular-nums">
                        {formatLocalDate(row.created_at)} · {formatLocalTime(row.created_at)}
                      </span>
                      <span className="font-extrabold text-primary tabular-nums">
                        Total: {formatRupees(row.total_after)}
                      </span>
                    </div>
                  </article>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-border bg-surface/50 px-4 py-3 sm:px-6">
                  <p className="text-xs font-bold text-text-muted tabular-nums">
                    Page {page} of {totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 rounded-xl border border-border-strong bg-surface-elevated px-3 py-1.5 text-xs font-extrabold text-text transition hover:bg-surface-hover disabled:opacity-45"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="inline-flex items-center gap-1 rounded-xl border border-border-strong bg-surface-elevated px-3 py-1.5 text-xs font-extrabold text-text transition hover:bg-surface-hover disabled:opacity-45"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </Layout>
  )
}
