export const CHALLENGE_MIN = 1
export const CHALLENGE_MAX = 365
export const CHALLENGE_COUNT = 365
export const GRID_COLUMNS = 10
export const TOTAL_POSSIBLE_AMOUNT = (CHALLENGE_MAX * (CHALLENGE_MAX + 1)) / 2 // 66,795

export type SavingsFilter = 'all' | 'completed' | 'pending'

/**
 * Generates challenge numbers strictly in code from 365 down to 1.
 * Never hardcoded manually.
 */
export function generateChallengeNumbers(): number[] {
  return Array.from({ length: CHALLENGE_COUNT }, (_, index) => CHALLENGE_MAX - index)
}

/**
 * Splits a list of numbers into rows of exactly 10 columns,
 * padding the final row with `null` values to keep the grid aligned.
 */
export function buildGridRows(numbers: number[], columns = GRID_COLUMNS): (number | null)[][] {
  const rows: (number | null)[][] = []
  for (let i = 0; i < numbers.length; i += columns) {
    const slice = numbers.slice(i, i + columns)
    const row: (number | null)[] = [...slice]
    while (row.length < columns) {
      row.push(null)
    }
    rows.push(row)
  }
  return rows
}

/**
 * Filters the challenge numbers while preserving exact descending order.
 */
export function filterChallengeNumbers(
  numbers: number[],
  completedSet: ReadonlySet<number>,
  filter: SavingsFilter,
): number[] {
  if (filter === 'all') return numbers
  if (filter === 'completed') return numbers.filter((n) => completedSet.has(n))
  return numbers.filter((n) => !completedSet.has(n))
}

export interface SavingsStats {
  totalPossible: number
  totalSaved: number
  remainingAmount: number
  completedCount: number
  remainingCount: number
  percentage: number
  isAllComplete: boolean
}

export function calculateSavingsStats(completedSet: ReadonlySet<number>): SavingsStats {
  let totalSaved = 0
  let completedCount = 0

  completedSet.forEach((n) => {
    if (Number.isInteger(n) && n >= CHALLENGE_MIN && n <= CHALLENGE_MAX) {
      totalSaved += n
      completedCount += 1
    }
  })

  const remainingAmount = TOTAL_POSSIBLE_AMOUNT - totalSaved
  const remainingCount = CHALLENGE_COUNT - completedCount
  const percentage = (totalSaved / TOTAL_POSSIBLE_AMOUNT) * 100

  return {
    totalPossible: TOTAL_POSSIBLE_AMOUNT,
    totalSaved,
    remainingAmount,
    completedCount,
    remainingCount,
    percentage,
    isAllComplete: completedCount === CHALLENGE_COUNT,
  }
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/**
 * Formats an integer amount in Indian rupee style (e.g., ₹66,795).
 */
export function formatRupees(amount: number): string {
  return inrFormatter.format(amount)
}

/**
 * Formats a timestamp string into local date and time parts.
 */
export function formatLocalDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatLocalTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date)
}

export const MOTIVATIONAL_LINES: string[] = [
  'Small green steps every day grow into ₹66,795.',
  'Future you is already smiling at every rupee you tuck away.',
  'Tick one box today and watch your savings jar bloom.',
  'Consistency beats perfection — one cozy rupee milestone at a time.',
  'Every completed number is a promise kept to yourself.',
  'From ₹365 down to ₹1, every win counts the same in spirit.',
]

export function getMotivationalLine(completedCount: number): string {
  if (completedCount === CHALLENGE_COUNT) {
    return 'You did it! All 365 days saved — ₹66,795 complete!'
  }
  if (completedCount === 0) {
    return 'Ready to plant your very first coin for 2027?'
  }
  return MOTIVATIONAL_LINES[completedCount % MOTIVATIONAL_LINES.length]
}

export function getCongratulationsMessage(amount: number, remainingCount: number): string {
  if (remainingCount === 0) {
    return `Incredible! ${formatRupees(amount)} saved — you completed all 365 numbers!`
  }
  const phrases = [
    `Yay! ${formatRupees(amount)} saved in your jar.`,
    `Nice work! ${formatRupees(amount)} tucked away safely.`,
    `Leaf by leaf! ${formatRupees(amount)} added to your 2027 goal.`,
    `Awesome discipline! ${formatRupees(amount)} done.`,
  ]
  return phrases[amount % phrases.length]
}
