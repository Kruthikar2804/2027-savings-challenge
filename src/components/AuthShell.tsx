import type { ReactNode } from 'react'
import { BrandMark, GreenHeartIcon, LeafIcon } from './DecorativeAccents'
import { PiggyBankSvg } from './PiggyBankSvg'
import { ThemeToggle } from './ThemeToggle'

interface AuthShellProps {
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandMark className="h-9 w-9 shrink-0" />
          <span className="truncate text-sm font-black tracking-tight text-text sm:text-lg">
            2027 Savings Challenge
          </span>
        </div>
        <ThemeToggle compact />
      </div>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center py-8 sm:py-10">
        <div className="grid w-full items-center gap-8 lg:grid-cols-[1.05fr_1fr]">
          {/* Left hero copy on desktop */}
          <section className="hidden space-y-5 lg:block">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-accent-soft px-3.5 py-1.5 text-xs font-extrabold text-primary">
              <LeafIcon className="h-4 w-4" />
              <span>365 Days · ₹365 down to ₹1</span>
            </div>
            <h1 className="text-4xl font-black leading-tight tracking-tight text-text">
              Turn tiny daily saves into{' '}
              <span className="text-primary tabular-nums">₹66,795</span> in 2027.
            </h1>
            <p className="max-w-md text-base font-semibold leading-relaxed text-text-muted">
              Check off each rupee milestone one cute box at a time. Your progress syncs securely
              across devices with full history and zero double-counting.
            </p>
            <div className="card-soft inline-flex items-center gap-5 rounded-3xl px-6 py-4">
              <PiggyBankSvg className="h-20 w-24 animate-float-gentle" mood="happy" />
              <div className="space-y-1">
                <p className="text-sm font-extrabold text-text">Cozy pachai green planner</p>
                <p className="inline-flex items-center gap-1 text-xs font-bold text-text-muted">
                  <GreenHeartIcon className="h-3.5 w-3.5" />
                  <span>Light, Dark &amp; System modes</span>
                </p>
              </div>
            </div>
          </section>

          {/* Right auth card */}
          <section className="card-hero mx-auto w-full max-w-md rounded-3xl p-6 sm:p-8 animate-pop-in">
            <div className="mb-5 flex flex-col items-center text-center">
              <PiggyBankSvg className="mb-2 h-16 w-20 lg:hidden" mood="happy" />
              <h2 className="text-2xl font-black tracking-tight text-text">{title}</h2>
              <p className="mt-1 text-sm font-semibold text-text-muted">{subtitle}</p>
            </div>
            {children}
            {footer && <div className="mt-6 text-center text-sm font-semibold text-text-muted">{footer}</div>}
          </section>
        </div>
      </main>
    </div>
  )
}
