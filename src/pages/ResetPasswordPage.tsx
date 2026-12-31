import { AlertCircle, CheckCircle2, KeyRound, Loader2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/AuthShell'
import { PasswordInput } from '../components/PasswordInput'
import { useAuth } from '../context/AuthContext'

export function ResetPasswordPage() {
  const { updatePassword, session, loading } = useAuth()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (password.length < 6) {
      setError('New password must be at least 6 characters long.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    const res = await updatePassword(password)
    setSubmitting(false)
    if (res.error) {
      setError(res.error)
      return
    }
    setSuccess(true)
    window.setTimeout(() => navigate('/', { replace: true }), 1600)
  }

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Keep your 2027 savings account safe and cozy."
      footer={
        <Link to="/login" className="font-extrabold text-primary hover:underline">
          Back to Log In
        </Link>
      }
    >
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-6 text-sm font-bold text-text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>Verifying reset link...</span>
        </div>
      ) : success ? (
        <div className="space-y-3 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-primary">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="text-sm font-bold text-text">
            Password updated! Taking you to your savings jar...
          </p>
        </div>
      ) : !session ? (
        <div className="space-y-4 text-center">
          <div className="flex items-start gap-2.5 rounded-2xl border border-gold-border bg-gold-soft px-3.5 py-3 text-left text-xs font-semibold text-text">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
            <p>
              This reset link is missing or has expired. Please request a fresh password reset link
              from your email.
            </p>
          </div>
          <Link
            to="/forgot-password"
            className="inline-flex w-full items-center justify-center rounded-2xl bg-primary px-5 py-3 text-sm font-extrabold text-primary-text hover:bg-primary-hover"
          >
            Request New Reset Link
          </Link>
        </div>
      ) : (
        <>
          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-2xl border border-danger-border bg-danger-bg px-3.5 py-3 text-xs font-bold text-danger"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <PasswordInput
              id="reset-password"
              label="New password"
              autoComplete="new-password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
            <PasswordInput
              id="reset-confirm"
              label="Confirm new password"
              autoComplete="new-password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your new password"
            />
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-extrabold text-primary-text shadow-sm transition hover:bg-primary-hover disabled:opacity-65"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  <span>Update Password</span>
                </>
              )}
            </button>
          </form>
        </>
      )}
    </AuthShell>
  )
}
