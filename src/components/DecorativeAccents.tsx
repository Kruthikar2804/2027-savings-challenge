export function LeafIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 4C11.5 4 5.5 7.5 4 16c0 1.5.5 3 1 4 8.5-1.5 14-7.5 15-16Z"
        fill="var(--accent)"
        fillOpacity="0.28"
        stroke="var(--primary)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M5 19c3.5-4.5 7.5-8 12.5-11.5"
        stroke="var(--primary)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function CoinIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" fill="#F6D273" stroke="var(--gold)" strokeWidth="2" />
      <circle cx="12" cy="12" r="6.8" stroke="#B77910" strokeWidth="1.2" opacity="0.55" />
      <text
        x="12"
        y="15.8"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="800"
        fill="#10261A"
        fontFamily="var(--font-sans)"
      >
        ₹
      </text>
    </svg>
  )
}

export function GreenHeartIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 20.5S4 15.2 4 9.5A4.6 4.6 0 0 1 8.6 4.9c1.5 0 2.7.7 3.4 1.8.7-1.1 1.9-1.8 3.4-1.8A4.6 4.6 0 0 1 20 9.5c0 5.7-8 11-8 11Z"
        fill="var(--accent)"
        fillOpacity="0.85"
        stroke="var(--primary)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function BrandMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="44" height="44" rx="13" fill="var(--primary)" />
      <circle cx="22" cy="24" r="12.5" fill="#F1FAF3" />
      <text
        x="22"
        y="29"
        textAnchor="middle"
        fontSize="16"
        fontWeight="900"
        fill="#1F7A3A"
        fontFamily="var(--font-sans)"
      >
        ₹
      </text>
      <path d="M22.5 10.5c3-5 9-5 10.5-2.5-1.5 3.5-5.5 5.5-10.5 2.5Z" fill="#34B35A" />
      <path d="M21.5 11c-1.8-3.4-5.5-4.2-7.5-2 1.2 2.8 4.2 4 7.5 2Z" fill="#9AEFB3" />
    </svg>
  )
}
