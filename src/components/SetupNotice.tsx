import { AlertTriangle } from 'lucide-react'

export function SetupNotice() {
  return (
    <div
      role="status"
      className="mb-5 rounded-2xl border border-gold-border bg-gold-soft p-3.5 text-left text-xs font-semibold text-text"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-extrabold">Supabase keys not configured yet</p>
          <p className="leading-relaxed text-text-muted">
            Copy <code className="rounded bg-bg/60 px-1 py-0.5 font-mono text-[11px]">.env.example</code>{' '}
            to <code className="rounded bg-bg/60 px-1 py-0.5 font-mono text-[11px]">.env.local</code>,
            add your project URL and publishable key, then restart the app to enable live sign-in.
          </p>
        </div>
      </div>
    </div>
  )
}
