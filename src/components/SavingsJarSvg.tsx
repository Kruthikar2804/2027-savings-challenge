interface SavingsJarSvgProps {
  /** Progress percentage from 0 to 100 */
  percentage: number
  className?: string
}

/**
 * Cute inline SVG savings jar whose green rupee-filled interior rises
 * smoothly as challenge progress grows.
 */
export function SavingsJarSvg({ percentage, className = 'h-28 w-24' }: SavingsJarSvgProps) {
  const clamped = Math.max(0, Math.min(100, percentage))
  // Jar interior vertical bounds: top y=30, bottom y=98 (height = 68)
  const innerTop = 30
  const innerHeight = 68
  const fillHeight = (clamped / 100) * innerHeight
  const fillY = innerTop + (innerHeight - fillHeight)

  return (
    <svg
      viewBox="0 0 96 116"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`Savings jar ${Math.round(clamped)}% full`}
    >
      <defs>
        <clipPath id="jar-interior-clip">
          <path d="M22 36c0-4 3-7 8-7h36c5 0 8 3 8 7v48c0 9-7 16-16 16H38c-9 0-16-7-16-16V36Z" />
        </clipPath>
        <linearGradient id="jar-liquid-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--primary)" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="48" cy="107" rx="28" ry="4" fill="var(--piggy-stroke)" opacity="0.14" />

      {/* Jar cork/metal lid */}
      <rect
        x="27"
        y="9"
        width="42"
        height="13"
        rx="4"
        fill="var(--piggy-body-dark)"
        stroke="var(--jar-outline)"
        strokeWidth="2.5"
      />
      <rect
        x="31"
        y="22"
        width="34"
        height="6"
        rx="2"
        fill="var(--surface)"
        stroke="var(--jar-outline)"
        strokeWidth="2.2"
      />
      {/* Lid highlight & coin slot */}
      <rect x="41" y="13.5" width="14" height="3.5" rx="1.75" fill="var(--jar-outline)" />

      {/* Cute little leaf sticker tied to jar neck */}
      <path
        d="M66 24c6-4 13-1 13 4-4 3-10 2-13-4Z"
        fill="var(--accent)"
        stroke="var(--jar-outline)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Glass background */}
      <path
        d="M20 35c0-5 4-9 9-9h38c5 0 9 4 9 9v49c0 10-8 18-18 18H38c-10 0-18-8-18-18V35Z"
        fill="var(--jar-glass)"
        stroke="var(--jar-outline)"
        strokeWidth="2.8"
      />

      {/* Rising liquid & floating gold coins clipped inside jar */}
      <g clipPath="url(#jar-interior-clip)">
        <g
          style={{
            transform: `translateY(${fillY - innerTop}px)`,
            transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <rect x="16" y="30" width="64" height="82" fill="url(#jar-liquid-grad)" opacity="0.92" />
          {/* Gentle wave crest */}
          <path
            d="M16 32c10-6 20 6 32 0s22-6 32 0v8H16v-8Z"
            fill="var(--accent)"
            opacity="0.7"
          />
          {/* Floating coins inside liquid */}
          {clamped > 4 && (
            <>
              <circle cx="34" cy="48" r="6.5" fill="var(--gold)" opacity="0.92" />
              <text
                x="34"
                y="51.5"
                textAnchor="middle"
                fontSize="8"
                fontWeight="800"
                fill="#10261A"
              >
                ₹
              </text>
            </>
          )}
          {clamped > 18 && (
            <circle cx="58" cy="56" r="5.5" fill="var(--gold)" opacity="0.88" />
          )}
          {clamped > 38 && (
            <circle cx="44" cy="68" r="6" fill="var(--gold-soft)" opacity="0.85" />
          )}
          {clamped > 62 && (
            <circle cx="60" cy="78" r="5.5" fill="var(--gold)" opacity="0.9" />
          )}
          {clamped > 82 && (
            <circle cx="35" cy="85" r="5" fill="var(--gold-soft)" opacity="0.9" />
          )}
        </g>
      </g>

      {/* Center percentage label badge */}
      <rect
        x="30"
        y="55"
        width="36"
        height="19"
        rx="9.5"
        fill="var(--surface-elevated)"
        stroke="var(--border-strong)"
        strokeWidth="1.5"
        opacity="0.95"
      />
      <text
        x="48"
        y="68"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="800"
        fill="var(--text)"
        className="tabular-nums"
        fontFamily="var(--font-sans)"
      >
        {Math.round(clamped)}%
      </text>

      {/* Glass reflection streak */}
      <path
        d="M27 38v34c0 3 1.5 6 3 8"
        stroke="#ffffff"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.5"
      />
      <circle cx="28" cy="86" r="2" fill="#ffffff" opacity="0.5" />
    </svg>
  )
}
