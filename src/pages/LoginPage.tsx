import { AlertCircle, CheckCircle2, Loader2, LogIn, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/AuthShell'
import { PasswordInput } from '../components/PasswordInput'
import { SetupNotice } from '../components/SetupNotice'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
  const { signIn, resendVerification, user, loading, configured } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo =
    (location.state as { from?: string } | null)?.from &&
    (location.state as { from?: string }).from !== '/login'
      ? (location.state as { from?: string }).from!
      : '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)

  if (!loading && user) {
    return <Navigate to={redirectTo} replace />
  }

  const showResend = Boolean(error && error.toLowerCase().includes('verify your email'))

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.')
      return
    }

    setSubmitting(true)
    const result = await signIn(email, password)
    setSubmitting(false)

    if (result.error) {
      setError(result.error)
      return
    }

    navigate(redirectTo, { replace: true })
  }

  async function handleResend() {
    if (!email.trim()) {
      setError('Enter your email address first so we can resend the verification link.')
      return
    }
    setResending(true)
    setNotice(null)
    const res = await resendVerification(email)
    setResending(false)
    if (res.error) {
      setError(res.error)
    } else {
      setError(null)
      setNotice('Verification email sent! Please check your inbox and spam folder.')
    }
  }

  return (
    <AuthShell
      title="Welcome back!"
      subtitle="Log in to continue ticking off your 2027 savings."
      footer={
        <>
          New to the challenge?{' '}
          <Link to="/register" className="font-extrabold text-primary hover:underline">
            Create an account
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
          <div className="space-y-1.5">
            <p>{error}</p>
            {showResend && (
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="inline-flex items-center gap-1 underline hover:opacity-80 disabled:opacity-60"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{resending ? 'Sending...' : 'Resend verification email'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2.5 rounded-2xl border border-border-strong bg-accent-soft px-3.5 py-3 text-xs font-bold text-primary"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{notice}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="block text-sm font-bold text-text">
            Email address
          </label>
          <input
            id="login-email"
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
          id="login-password"
          label="Password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
        />

        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-xs font-extrabold text-primary hover:underline">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-extrabold text-primary-text shadow-sm transition hover:bg-primary-hover disabled:opacity-65"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Logging in...</span>
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Log In</span>
            </>
          )}
        </button>
      </form>
    </AuthShell>
  )
}
