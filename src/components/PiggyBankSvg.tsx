interface PiggyBankSvgProps {
  className?: string
  mood?: 'happy' | 'celebrate'
}

/**
 * Cute inline SVG piggy bank in our pachai green & warm gold palette.
 * Zero pink or purple.
 */
export function PiggyBankSvg({ className = 'h-20 w-24', mood = 'happy' }: PiggyBankSvgProps) {
  return (
    <svg
      viewBox="0 0 120 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Floating golden rupee coin dropping into slot */}
      <g className={mood === 'celebrate' ? 'animate-float-gentle' : ''}>
        <circle cx="58" cy="14" r="10" fill="var(--gold)" stroke="var(--piggy-stroke)" strokeWidth="2" />
        <circle cx="58" cy="14" r="7" fill="var(--gold-soft)" opacity="0.55" />
        <text
          x="58"
          y="18"
          textAnchor="middle"
          fontSize="11"
          fontWeight="800"
          fill="#10261A"
          fontFamily="var(--font-sans)"
        >
          ₹
        </text>
      </g>

      {/* Little sprout leaf on back for fresh pachai charm */}
      <path
        d="M36 33c-3-9 4-15 11-11-2 7-6 11-11 11Z"
        fill="var(--accent)"
        stroke="var(--piggy-stroke)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M35 33c-6-6-13-4-14 2 5 4 10 3 14-2Z"
        fill="var(--piggy-body-dark)"
        stroke="var(--piggy-stroke)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Curly tail */}
      <path
        d="M23 56c-6 0-9-5-6-9 2-3 6-1 5 2-1 2-4 2-4 0"
        stroke="var(--piggy-stroke)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />

      {/* Back legs */}
      <rect
        x="34"
        y="71"
        width="12"
        height="16"
        rx="6"
        fill="var(--piggy-body-dark)"
        stroke="var(--piggy-stroke)"
        strokeWidth="2.5"
      />
      <rect
        x="71"
        y="71"
        width="12"
        height="16"
        rx="6"
        fill="var(--piggy-body-dark)"
        stroke="var(--piggy-stroke)"
        strokeWidth="2.5"
      />

      {/* Back ear */}
      <path
        d="M78 36c4-9 13-11 14-3 1 5-4 8-8 9"
        fill="var(--piggy-body-dark)"
        stroke="var(--piggy-stroke)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Main round body */}
      <ellipse
        cx="59"
        cy="56"
        rx="37"
        ry="26"
        fill="var(--piggy-body)"
        stroke="var(--piggy-stroke)"
        strokeWidth="2.6"
      />

      {/* Soft belly highlight */}
      <path
        d="M35 45c8-9 28-12 42-6"
        stroke="var(--bg)"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.45"
      />

      {/* Coin slot */}
      <rect
        x="48"
        y="34"
        width="20"
        height="4.5"
        rx="2.25"
        fill="var(--piggy-stroke)"
      />

      {/* Front legs */}
      <rect
        x="42"
        y="73"
        width="13"
        height="16"
        rx="6.5"
        fill="var(--piggy-body)"
        stroke="var(--piggy-stroke)"
        strokeWidth="2.5"
      />
      <rect
        x="63"
        y="73"
        width="13"
        height="16"
        rx="6.5"
        fill="var(--piggy-body)"
        stroke="var(--piggy-stroke)"
        strokeWidth="2.5"
      />

      {/* Front ear */}
      <path
        d="M70 36c2-9 10-13 14-6 3 5-2 10-8 11"
        fill="var(--piggy-body)"
        stroke="var(--piggy-stroke)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Snout */}
      <ellipse
        cx="95"
        cy="57"
        rx="11"
        ry="9"
        fill="var(--piggy-snout)"
        stroke="var(--piggy-stroke)"
        strokeWidth="2.5"
      />
      <circle cx="92" cy="56" r="1.8" fill="var(--piggy-stroke)" />
      <circle cx="98" cy="56" r="1.8" fill="var(--piggy-stroke)" />

      {/* Happy eye */}
      {mood === 'celebrate' ? (
        <path
          d="M76 49c2-3 6-3 8 0"
          stroke="var(--piggy-stroke)"
          strokeWidth="2.8"
          strokeLinecap="round"
          fill="none"
        />
      ) : (
        <>
          <circle cx="80" cy="48.5" r="3" fill="var(--piggy-stroke)" />
          <circle cx="81" cy="47.4" r="1" fill="#ffffff" />
        </>
      )}

      {/* Mint cheek blush (green, never pink!) */}
      <ellipse cx="75" cy="57" rx="4.5" ry="2.6" fill="var(--accent)" opacity="0.28" />

      {/* Tiny smile */}
      <path
        d="M79 61c2.5 2.5 6 2 7.5 0"
        stroke="var(--piggy-stroke)"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Subtle shadow */}
      <ellipse cx="59" cy="91" rx="33" ry="3.5" fill="var(--piggy-stroke)" opacity="0.12" />
    </svg>
  )
}
