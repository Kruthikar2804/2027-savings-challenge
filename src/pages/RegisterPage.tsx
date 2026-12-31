import { AlertCircle, CheckCircle2, Loader2, Mail, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/AuthShell'
import { PasswordInput } from '../components/PasswordInput'
import { SetupNotice } from '../components/SetupNotice'
import { useAuth } from '../context/AuthContext'

export function RegisterPage() {
  const { signUp, resendVerification, user, loading, configured } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [verifySent, setVerifySent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)
  const [resendMessage, setResendMessage] = useState<string | null>(null)

  if (!loading && user) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setResendMessage(null)

    if (!name.trim()) {
      setError('Please enter your name.')
      return
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    const result = await signUp(name, email, password)
    setSubmitting(false)

    if (result.error) {
      setError(result.error)
      return
    }

    if (result.needsVerification) {
      setVerifySent(true)
    } else {
      navigate('/', { replace: true })
    }
  }

  async function handleResend() {
    setResending(true)
    setResendMessage(null)
    const res = await resendVerification(email)
    setResending(false)
    setResendMessage(res.error ? res.error : 'Another verification email has been sent.')
  }

  if (verifySent) {
    return (
      <AuthShell
        title="Check your email!"
        subtitle="One tiny step before your savings jar is ready."
        footer={
          <Link to="/login" className="font-extrabold text-primary hover:underline">
            Back to Log In
          </Link>
        }
      >
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-primary">
            <Mail className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold leading-relaxed text-text">
            We sent a verification link to{' '}
            <span className="font-extrabold text-primary">{email.trim()}</span>. Open it to activate
            your account, then log in.
          </p>
          <p className="text-xs font-semibold text-text-muted">
            Didn&apos;t see it? Check your spam or promotions folder.
          </p>
          {resendMessage && (
            <div className="flex items-center justify-center gap-1.5 rounded-2xl border border-border-strong bg-accent-soft px-3 py-2 text-xs font-bold text-primary">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{resendMessage}</span>
            </div>
          )}
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="w-full rounded-2xl border border-border-strong bg-surface px-4 py-2.5 text-sm font-extrabold text-text transition hover:bg-surface-hover disabled:opacity-60"
          >
            {resending ? 'Sending again...' : 'Resend verification email'}
          </button>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Start your 2027 jar"
      subtitle="Create your account and save ₹66,795 step by step."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-extrabold text-primary hover:underline">
            Log in
          </Link>
        </>
      }
    >
      {!configured && <SetupNotice />}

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
        <div className="space-y-1.5">
          <label htmlFor="reg-name" className="block text-sm font-bold text-text">
            Your name
          </label>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Priya"
            className="w-full rounded-2xl border border-border-strong bg-surface-elevated px-4 py-3 text-sm font-semibold text-text placeholder:text-text-muted/70 transition focus:border-primary focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reg-email" className="block text-sm font-bold text-text">
            Email address
          </label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-2xl border border-border-strong bg-surface-elevated px-4 py-3 text-sm font-semibold text-text placeholder:text-text-muted/70 transition focus:border-primary focus:outline-none"
          />
        </div>

        <PasswordInput
          id="reg-password"
          label="Password"
          autoComplete="new-password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
        />

        <PasswordInput
          id="reg-confirm"
          label="Confirm password"
          autoComplete="new-password"
          required
          minLength={6}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your password"
        />

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-extrabold text-primary-text shadow-sm transition hover:bg-primary-hover disabled:opacity-65"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Create Account</span>
            </>
          )}
        </button>
      </form>
    </AuthShell>
  )
}
