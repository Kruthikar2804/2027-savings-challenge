import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  Palette,
  RotateCcw,
  Save,
  User as UserIcon,
} from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { PasswordInput } from '../components/PasswordInput'
import { SavingsJarSvg } from '../components/SavingsJarSvg'
import { ThemeToggle } from '../components/ThemeToggle'
import { Toast, type ToastData } from '../components/Toast'
import { useAuth } from '../context/AuthContext'
import {
  calculateSavingsStats,
  formatLocalDate,
  formatRupees,
  TOTAL_POSSIBLE_AMOUNT,
} from '../lib/savings'
import { supabase } from '../lib/supabase'

export function ProfilePage() {
  const { user, profile, updateProfileName, updatePassword, signOut } = useAuth()
  const navigate = useNavigate()

  const [completedSet, setCompletedSet] = useState<Set<number>>(new Set())
  const [statsLoading, setStatsLoading] = useState(true)

  const [nameInput, setNameInput] = useState('')
  const [savingName, setSavingName] = useState(false)
  const [nameFeedback, setNameFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  )

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordFeedback, setPasswordFeedback] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const [resetText, setResetText] = useState('')
  const [resetting, setResetting] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [toast, setToast] = useState<ToastData | null>(null)

  useEffect(() => {
    setNameInput(profile?.name || '')
  }, [profile?.name])

  const loadStats = useCallback(async () => {
    if (!supabase || !user) {
      setStatsLoading(false)
      return
    }
    setStatsLoading(true)
    const { data } = await supabase
      .from('savings_records')
      .select('number')
      .eq('user_id', user.id)
      .eq('is_completed', true)

    const next = new Set<number>()
    for (const row of data ?? []) next.add(row.number)
    setCompletedSet(next)
    setStatsLoading(false)
  }, [user])

  useEffect(() => {
    void loadStats()
  }, [loadStats])

  const stats = calculateSavingsStats(completedSet)
  const createdAt = profile?.created_at || user?.created_at || ''
  const email = profile?.email || user?.email || '—'

  async function handleSaveName(e: FormEvent) {
    e.preventDefault()
    setNameFeedback(null)
    if (!nameInput.trim()) {
      setNameFeedback({ type: 'error', text: 'Name cannot be empty.' })
      return
    }
    setSavingName(true)
    const res = await updateProfileName(nameInput)
    setSavingName(false)
    if (res.error) {
      setNameFeedback({ type: 'error', text: res.error })
    } else {
      setNameFeedback({ type: 'success', text: 'Your name has been updated!' })
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault()
    setPasswordFeedback(null)
    if (newPassword.length < 6) {
      setPasswordFeedback({ type: 'error', text: 'New password must be at least 6 characters.' })
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ type: 'error', text: 'Passwords do not match.' })
      return
    }
    setSavingPassword(true)
    const res = await updatePassword(newPassword)
    setSavingPassword(false)
    if (res.error) {
      setPasswordFeedback({ type: 'error', text: res.error })
    } else {
      setNewPassword('')
      setConfirmPassword('')
      setPasswordFeedback({ type: 'success', text: 'Password updated successfully.' })
    }
  }

  async function handleResetProgress(e: FormEvent) {
    e.preventDefault()
    if (!supabase || resetText !== 'RESET' || resetting) return

    setResetting(true)
    const { error } = await supabase.rpc('reset_progress', { p_confirmation: 'RESET' })
    setResetting(false)

    if (error) {
      setToast({
        id: Date.now(),
        type: 'error',
        message: error.message || 'Could not reset progress. Please try again.',
      })
      return
    }

    setCompletedSet(new Set())
    setResetText('')
    setToast({
      id: Date.now(),
      type: 'success',
      message: 'All progress has been reset to ₹0 and logged in history.',
    })
  }

  async function handleLogout() {
    setLoggingOut(true)
    const res = await signOut()
    setLoggingOut(false)
    if (res.error) {
      setToast({ id: Date.now(), type: 'error', message: res.error })
      return
    }
    navigate('/login', { replace: true })
  }

  return (
    <Layout>
      <div className="space-y-4 sm:space-y-5">
        {/* Profile summary header */}
        <section className="card-hero rounded-3xl p-5 sm:p-6">
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-primary text-2xl font-black text-primary-text shadow-sm">
                {(profile?.name || email || 'S').charAt(0).toUpperCase()}
              </div>
              <div className="space-y-1">
                <h1 className="text-2xl font-black tracking-tight text-text">
                  {profile?.name || 'Saver'}
                </h1>
                <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-muted">
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{email}</span>
                </p>
                {createdAt && (
                  <p className="flex items-center justify-center gap-1.5 text-xs font-bold text-text-muted sm:justify-start">
                    <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Joined {formatLocalDate(createdAt)}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface/80 px-4 py-3">
              <SavingsJarSvg percentage={stats.percentage} className="h-20 w-16 shrink-0" />
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-text-muted">Total Saved</p>
                <p className="text-xl font-black text-primary tabular-nums">
                  {statsLoading ? '—' : formatRupees(stats.totalSaved)}
                </p>
                <p className="text-xs font-bold text-text-muted tabular-nums">
                  {statsLoading
                    ? 'Loading...'
                    : `${stats.completedCount} / 365 (${stats.percentage.toFixed(1)}%) of ${formatRupees(TOTAL_POSSIBLE_AMOUNT)}`}
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* Edit profile name */}
          <section className="card-surface rounded-3xl p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <UserIcon className="h-5 w-5 text-primary" aria-hidden="true" />
              <h2 className="text-lg font-black text-text">Profile Details</h2>
            </div>

            <form onSubmit={handleSaveName} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="profile-name" className="block text-sm font-bold text-text">
                  Display name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  maxLength={120}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full rounded-2xl border border-border-strong bg-surface-elevated px-4 py-2.5 text-sm font-semibold text-text focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-email" className="block text-sm font-bold text-text">
                  Email address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  readOnly
                  disabled
                  value={email}
                  className="w-full rounded-2xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-text-muted"
                />
              </div>

              {nameFeedback && (
                <div
                  role={nameFeedback.type === 'error' ? 'alert' : 'status'}
                  className={`flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-bold ${
                    nameFeedback.type === 'error'
                      ? 'border-danger-border bg-danger-bg text-danger'
                      : 'border-border-strong bg-accent-soft text-primary'
                  }`}
                >
                  {nameFeedback.type === 'error' ? (
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{nameFeedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={savingName}
                className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-2.5 text-sm font-extrabold text-primary-text shadow-sm transition hover:bg-primary-hover disabled:opacity-65"
              >
                {savingName ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Save Name</span>
              </button>
            </form>
          </section>

          {/* Change password */}
          <section className="card-surface rounded-3xl p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-primary" aria-hidden="true" />
              <h2 className="text-lg font-black text-text">Change Password</h2>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <PasswordInput
                id="settings-new-password"
                label="New password"
                autoComplete="new-password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
              />
              <PasswordInput
                id="settings-confirm-password"
                label="Confirm new password"
                autoComplete="new-password"
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
              />

              {passwordFeedback && (
                <div
                  role={passwordFeedback.type === 'error' ? 'alert' : 'status'}
                  className={`flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-bold ${
                    passwordFeedback.type === 'error'
                      ? 'border-danger-border bg-danger-bg text-danger'
                      : 'border-border-strong bg-accent-soft text-primary'
                  }`}
                >
                  {passwordFeedback.type === 'error' ? (
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{passwordFeedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-2.5 text-sm font-extrabold text-primary-text shadow-sm transition hover:bg-primary-hover disabled:opacity-65"
              >
                {savingPassword ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Update Password</span>
              </button>
            </form>
          </section>

          {/* Theme preference & Account actions */}
          <section className="card-surface flex flex-col justify-between gap-5 rounded-3xl p-5 sm:p-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Palette className="h-5 w-5 text-primary" aria-hidden="true" />
                <h2 className="text-lg font-black text-text">Appearance</h2>
              </div>
              <p className="text-xs font-semibold text-text-muted sm:text-sm">
                Choose Light (fresh green &amp; white), Dark (green &amp; black), or follow your
                device&apos;s theme. Your choice is remembered automatically.
              </p>
              <div className="pt-1">
                <ThemeToggle />
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <button
                type="button"
                onClick={() => void handleLogout()}
                disabled={loggingOut}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-border-strong bg-surface px-5 py-2.5 text-sm font-extrabold text-text transition hover:bg-surface-hover disabled:opacity-60 sm:w-auto"
              >
                {loggingOut ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Log Out</span>
              </button>
            </div>
          </section>

          {/* Danger zone: Reset progress */}
          <section className="rounded-3xl border border-danger-border bg-danger-bg/60 p-5 sm:p-6">
            <div className="mb-3 flex items-center gap-2 text-danger">
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-lg font-black">Reset Challenge Progress</h2>
            </div>
            <p className="text-xs font-semibold leading-relaxed text-text-muted sm:text-sm">
              This will mark all 365 numbers back to pending and bring your total saved to{' '}
              <span className="font-extrabold text-text">₹0</span>. Your history log keeps a record
              of the reset.
            </p>

            <form onSubmit={handleResetProgress} className="mt-4 space-y-3">
              <div className="space-y-1.5">
                <label htmlFor="reset-confirm-input" className="block text-xs font-extrabold text-text">
                  Type <span className="rounded bg-bg px-1.5 py-0.5 font-mono text-danger">RESET</span>{' '}
                  to confirm
                </label>
                <input
                  id="reset-confirm-input"
                  type="text"
                  autoComplete="off"
                  value={resetText}
                  onChange={(e) => setResetText(e.target.value)}
                  placeholder="RESET"
                  className="w-full rounded-2xl border border-danger-border bg-surface-elevated px-4 py-2.5 text-sm font-bold text-text placeholder:text-text-muted/60 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={resetText !== 'RESET' || resetting}
                className="inline-flex items-center gap-2 rounded-2xl border border-danger-border bg-danger-bg px-5 py-2.5 text-sm font-extrabold text-danger transition hover:opacity-90 disabled:opacity-45"
              >
                {resetting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Reset All Progress</span>
              </button>
            </form>
          </section>
        </div>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </Layout>
  )
}
