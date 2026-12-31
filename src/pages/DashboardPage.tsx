import { AlertCircle, Loader2, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CelebrationModal } from '../components/CelebrationModal'
import { ConfirmModal } from '../components/ConfirmModal'
import { Layout } from '../components/Layout'
import { ProgressSummary } from '../components/ProgressSummary'
import { SavingsGrid } from '../components/SavingsGrid'
import { Toast, type ToastData } from '../components/Toast'
import { useAuth } from '../context/AuthContext'
import {
  calculateSavingsStats,
  formatRupees,
  getCongratulationsMessage,
} from '../lib/savings'
import { supabase } from '../lib/supabase'

interface PendingAction {
  number: number
  mode: 'save' | 'undo'
}

export function DashboardPage() {
  const { user, profile } = useAuth()
  const [completedSet, setCompletedSet] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [busyNumber, setBusyNumber] = useState<number | null>(null)
  const [recentlySavedNumber, setRecentlySavedNumber] = useState<number | null>(null)
  const [toast, setToast] = useState<ToastData | null>(null)
  const [showCelebration, setShowCelebration] = useState(false)

  const toastSeq = useRef(0)

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    toastSeq.current += 1
    setToast({ id: toastSeq.current, type, message })
  }, [])

  const fetchCompletedRecords = useCallback(async () => {
    if (!supabase || !user) {
      setLoading(false)
      return
    }
    setLoading(true)
    setLoadError(null)

    const { data, error } = await supabase
      .from('savings_records')
      .select('number')
      .eq('user_id', user.id)
      .eq('is_completed', true)

    if (error) {
      setLoadError('Could not load your saved numbers. Please try refreshing.')
      setLoading(false)
      return
    }

    const next = new Set<number>()
    for (const row of data ?? []) {
      next.add(row.number)
    }
    setCompletedSet(next)
    setLoading(false)
  }, [user])

  useEffect(() => {
    void fetchCompletedRecords()
  }, [fetchCompletedRecords])

  const stats = useMemo(() => calculateSavingsStats(completedSet), [completedSet])
  const userName =
    profile?.name?.trim() ||
    (typeof user?.user_metadata?.name === 'string' && user.user_metadata.name.trim()) ||
    user?.email?.split('@')[0] ||
    'Saver'

  const handleSelectNumber = useCallback((num: number, isCompleted: boolean) => {
    setPendingAction({ number: num, mode: isCompleted ? 'undo' : 'save' })
  }, [])

  const handleConfirmAction = useCallback(async () => {
    if (!pendingAction || !supabase || submitting) return

    const { number, mode } = pendingAction
    const previous = new Set(completedSet)

    setSubmitting(true)
    setBusyNumber(number)

    // Optimistic update for snappy feedback; restored automatically on any error
    const optimistic = new Set(completedSet)
    if (mode === 'save') optimistic.add(number)
    else optimistic.delete(number)
    setCompletedSet(optimistic)
    setPendingAction(null)

    try {
      const rpcName = mode === 'save' ? 'save_number' : 'undo_number'
      const { data, error } = await supabase.rpc(rpcName, { p_number: number })

      if (error || !data) {
        setCompletedSet(previous)
        showToast(
          'error',
          error?.message ||
            `Could not ${mode === 'save' ? 'save' : 'undo'} ${formatRupees(number)}. Your previous progress was restored.`,
        )
        return
      }

      if (mode === 'save') {
        if (data.status === 'already_saved') {
          showToast('success', `${formatRupees(number)} was already saved.`)
        } else {
          setRecentlySavedNumber(number)
          window.setTimeout(() => setRecentlySavedNumber(null), 500)
          const remaining = 365 - data.completed_count
          showToast('success', getCongratulationsMessage(number, remaining))
          if (data.completed_count === 365) {
            setShowCelebration(true)
          }
        }
      } else {
        if (data.status === 'already_pending') {
          showToast('success', `${formatRupees(number)} is already pending.`)
        } else {
          showToast('success', `${formatRupees(number)} moved back to pending.`)
        }
      }
    } catch {
      setCompletedSet(previous)
      showToast(
        'error',
        `Network error while updating ${formatRupees(number)}. Your previous progress was restored.`,
      )
    } finally {
      setSubmitting(false)
      setBusyNumber(null)
    }
  }, [pendingAction, completedSet, submitting, showToast])

  return (
    <Layout>
      <div className="space-y-4 sm:space-y-5">
        <ProgressSummary
          userName={userName}
          stats={stats}
          onOpenCelebration={() => setShowCelebration(true)}
        />

        {loading ? (
          <div className="card-surface flex flex-col items-center justify-center gap-3 rounded-3xl py-16 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
            <p className="text-sm font-bold text-text-muted">Loading your 365 savings boxes...</p>
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="card-surface flex flex-col items-center gap-3 rounded-3xl px-6 py-10 text-center"
          >
            <AlertCircle className="h-8 w-8 text-danger" aria-hidden="true" />
            <p className="text-sm font-extrabold text-text">{loadError}</p>
            <button
              type="button"
              onClick={() => void fetchCompletedRecords()}
              className="inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-2 text-sm font-extrabold text-primary-text transition hover:bg-primary-hover"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          <SavingsGrid
            completedSet={completedSet}
            busyNumber={busyNumber}
            recentlySavedNumber={recentlySavedNumber}
            onSelectNumber={handleSelectNumber}
          />
        )}
      </div>

      <ConfirmModal
        open={Boolean(pendingAction)}
        title={
          pendingAction?.mode === 'save'
            ? `Have you saved ${formatRupees(pendingAction.number)}?`
            : `Undo ${pendingAction ? formatRupees(pendingAction.number) : ''}?`
        }
        description={
          pendingAction?.mode === 'save' ? (
            <>
              Confirm to mark <span className="font-extrabold text-text">{formatRupees(pendingAction.number)}</span>{' '}
              as completed and add it to your 2027 savings total right away.
            </>
          ) : (
            <>
              This will mark{' '}
              <span className="font-extrabold text-text">
                {pendingAction ? formatRupees(pendingAction.number) : ''}
              </span>{' '}
              as pending again and subtract it from your current total. This action is recorded in
              your history.
            </>
          )
        }
        confirmLabel={pendingAction?.mode === 'save' ? 'Yes' : 'Yes, Undo'}
        cancelLabel="Cancel"
        variant={pendingAction?.mode === 'undo' ? 'danger' : 'primary'}
        loading={submitting}
        onConfirm={() => void handleConfirmAction()}
        onCancel={() => {
          if (!submitting) setPendingAction(null)
        }}
      />

      <CelebrationModal
        open={showCelebration}
        userName={userName}
        onClose={() => setShowCelebration(false)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </Layout>
  )
}
