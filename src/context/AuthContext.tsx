import type { Session, User } from '@supabase/supabase-js'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { Profile } from '../types/database'

interface AuthActionResult {
  error: string | null
  needsVerification?: boolean
}

interface AuthContextValue {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
  configured: boolean
  signIn: (email: string, password: string) => Promise<AuthActionResult>
  signUp: (name: string, email: string, password: string) => Promise<AuthActionResult>
  signOut: () => Promise<AuthActionResult>
  requestPasswordReset: (email: string) => Promise<AuthActionResult>
  updatePassword: (newPassword: string) => Promise<AuthActionResult>
  updateProfileName: (name: string) => Promise<AuthActionResult>
  resendVerification: (email: string) => Promise<AuthActionResult>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function friendlyAuthError(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please double-check and try again.'
  }
  if (lower.includes('email not confirmed')) {
    return 'Please verify your email address before signing in. Check your inbox (and spam folder).'
  }
  if (lower.includes('user already registered') || lower.includes('already exists')) {
    return 'An account with this email already exists. Try logging in instead.'
  }
  if (lower.includes('password should be at least')) {
    return 'Password must be at least 6 characters long.'
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Please wait a minute and try again.'
  }
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'Could not reach the server. Please check your internet connection.'
  }
  return message
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured)

  const loadProfile = useCallback(async (activeUser: User | null) => {
    if (!supabase || !activeUser) {
      setProfile(null)
      return
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, email, created_at')
      .eq('id', activeUser.id)
      .maybeSingle()

    if (!error && data) {
      setProfile(data)
      return
    }

    // Fallback display profile while trigger finishes or if profile row missing
    const metaName =
      typeof activeUser.user_metadata?.name === 'string' && activeUser.user_metadata.name.trim()
        ? activeUser.user_metadata.name.trim()
        : activeUser.email?.split('@')[0] || 'Saver'

    setProfile({
      id: activeUser.id,
      name: metaName,
      email: activeUser.email || '',
      created_at: activeUser.created_at,
    })
  }, [])

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let mounted = true

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!mounted) return
        setSession(data.session)
        setUser(data.session?.user ?? null)
        await loadProfile(data.session?.user ?? null)
        if (mounted) setLoading(false)
      })
      .catch(() => {
        if (mounted) setLoading(false)
      })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      // Defer DB read to avoid blocking inside auth callback
      window.setTimeout(() => {
        if (mounted) {
          void loadProfile(nextSession?.user ?? null)
        }
      }, 0)
    })

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [loadProfile])

  const signIn = useCallback(async (email: string, password: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: 'Supabase is not configured yet. Please add .env.local first.' }
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) return { error: friendlyAuthError(error.message) }
    return { error: null }
  }, [])

  const signUp = useCallback(
    async (name: string, email: string, password: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { error: 'Supabase is not configured yet. Please add .env.local first.' }
      }
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { name: name.trim() },
          emailRedirectTo: `${window.location.origin}/`,
        },
      })
      if (error) return { error: friendlyAuthError(error.message) }
      const needsVerification = !data.session
      return { error: null, needsVerification }
    },
    [],
  )

  const signOut = useCallback(async (): Promise<AuthActionResult> => {
    if (!supabase) return { error: null }
    const { error } = await supabase.auth.signOut()
    if (error) return { error: friendlyAuthError(error.message) }
    setProfile(null)
    return { error: null }
  }, [])

  const requestPasswordReset = useCallback(async (email: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: 'Supabase is not configured yet. Please add .env.local first.' }
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) return { error: friendlyAuthError(error.message) }
    return { error: null }
  }, [])

  const updatePassword = useCallback(async (newPassword: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: 'Supabase is not configured yet. Please add .env.local first.' }
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) return { error: friendlyAuthError(error.message) }
    return { error: null }
  }, [])

  const updateProfileName = useCallback(
    async (name: string): Promise<AuthActionResult> => {
      if (!supabase || !user) {
        return { error: 'You must be logged in to update your name.' }
      }
      const trimmed = name.trim()
      if (!trimmed) {
        return { error: 'Name cannot be empty.' }
      }
      if (trimmed.length > 120) {
        return { error: 'Name must be 120 characters or fewer.' }
      }
      const { data, error } = await supabase
        .from('profiles')
        .update({ name: trimmed })
        .eq('id', user.id)
        .select('id, name, email, created_at')
        .single()

      if (error) return { error: friendlyAuthError(error.message) }
      if (data) setProfile(data)
      // Also mirror in user metadata (non-blocking)
      void supabase.auth.updateUser({ data: { name: trimmed } })
      return { error: null }
    },
    [user],
  )

  const resendVerification = useCallback(async (email: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: 'Supabase is not configured yet. Please add .env.local first.' }
    }
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/` },
    })
    if (error) return { error: friendlyAuthError(error.message) }
    return { error: null }
  }, [])

  const refreshProfile = useCallback(async () => {
    await loadProfile(user)
  }, [loadProfile, user])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      loading,
      configured: isSupabaseConfigured,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
      updateProfileName,
      resendVerification,
      refreshProfile,
    }),
    [
      user,
      session,
      profile,
      loading,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
      updateProfileName,
      resendVerification,
      refreshProfile,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
