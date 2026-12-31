import { Grid3X3, History, User } from 'lucide-react'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { BrandMark, GreenHeartIcon } from './DecorativeAccents'
import { ThemeToggle } from './ThemeToggle'

const NAV_ITEMS = [
  { to: '/', label: 'Challenge', icon: Grid3X3, end: true },
  { to: '/history', label: 'History', icon: History, end: false },
  { to: '/profile', label: 'Profile', icon: User, end: false },
]

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Top sticky header */}
      <header className="sticky top-0 z-30 border-b border-border bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          <NavLink to="/" className="flex min-w-0 items-center gap-2.5">
            <BrandMark className="h-9 w-9 shrink-0" />
            <div className="min-w-0">
              <p className="truncate text-sm font-black leading-tight text-text sm:text-base">
                2027 Savings Challenge
              </p>
              <p className="hidden text-[11px] font-bold text-text-muted sm:block">
                ₹365 down to ₹1 · ₹66,795 goal
              </p>
            </div>
          </NavLink>

          {/* Desktop nav */}
          <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-extrabold transition ${
                    isActive
                      ? 'bg-primary text-primary-text shadow-xs'
                      : 'text-text-muted hover:bg-surface-hover hover:text-text'
                  }`
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="shrink-0">
            <span className="hidden sm:inline-flex">
              <ThemeToggle />
            </span>
            <span className="inline-flex sm:hidden">
              <ThemeToggle compact />
            </span>
          </div>
        </div>
      </header>

      {/* Main page content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-2.5 pb-24 pt-4 sm:px-6 sm:pt-6 md:pb-10">
        {children}
      </main>

      {/* Subtle footer on desktop */}
      <footer className="hidden border-t border-border/70 py-4 text-center text-xs font-bold text-text-muted md:block">
        <span className="inline-flex items-center gap-1.5">
          <span>Saved with care for 2027</span>
          <GreenHeartIcon className="h-3.5 w-3.5" />
          <span>One green box at a time</span>
        </span>
      </footer>

      {/* Mobile bottom navigation bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface-elevated/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-extrabold transition ${
                  isActive ? 'bg-accent-soft text-primary' : 'text-text-muted hover:text-text'
                }`
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
