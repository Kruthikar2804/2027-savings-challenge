import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import type { ThemePreference } from '../lib/theme'

interface ThemeToggleProps {
  compact?: boolean
}

const OPTIONS: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { preference, setPreference } = useTheme()

  return (
    <div
      role="group"
      aria-label="Theme selection"
      className="inline-flex items-center gap-0.5 rounded-full border border-border bg-surface p-1"
    >
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const active = preference === value
        return (
          <button
            key={value}
            type="button"
            onClick={() => setPreference(value)}
            aria-pressed={active}
            aria-label={`${label} theme`}
            title={`${label} theme`}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-colors ${
              compact ? 'h-8 w-8' : 'px-3 py-1.5'
            } ${
              active
                ? 'bg-primary text-primary-text shadow-sm'
                : 'text-text-muted hover:bg-surface-hover hover:text-text'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {!compact && <span>{label}</span>}
          </button>
        )
      })}
    </div>
  )
}
