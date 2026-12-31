import { describe, expect, it } from 'vitest'
import {
  buildGridRows,
  calculateSavingsStats,
  CHALLENGE_COUNT,
  filterChallengeNumbers,
  formatRupees,
  generateChallengeNumbers,
  GRID_COLUMNS,
  TOTAL_POSSIBLE_AMOUNT,
} from '../lib/savings'

describe('2027 Savings Challenge math & grid rules', () => {
  const numbers = generateChallengeNumbers()

  it('generates exactly 365 unique numbers from 365 down to 1', () => {
    expect(numbers).toHaveLength(CHALLENGE_COUNT)
    expect(new Set(numbers).size).toBe(365)
    expect(numbers[0]).toBe(365)
    expect(numbers[numbers.length - 1]).toBe(1)
  })

  it('keeps strict descending order left-to-right, top-to-bottom', () => {
    for (let i = 1; i < numbers.length; i++) {
      expect(numbers[i]).toBe(numbers[i - 1] - 1)
    }
  })

  it('sums to exactly 66,795 and 365 + 364 + 363 = 1,092', () => {
    const total = numbers.reduce((acc, n) => acc + n, 0)
    expect(total).toBe(66795)
    expect(TOTAL_POSSIBLE_AMOUNT).toBe(66795)
    expect(numbers[0] + numbers[1] + numbers[2]).toBe(1092)
  })

  it('renders 10 columns per row with exact final two rows', () => {
    const rows = buildGridRows(numbers)
    expect(rows).toHaveLength(37)
    for (const row of rows) {
      expect(row).toHaveLength(GRID_COLUMNS)
    }

    // Second-to-last row: 15 down to 6
    expect(rows[35]).toEqual([15, 14, 13, 12, 11, 10, 9, 8, 7, 6])

    // Final row: 5 4 3 2 1 followed by 5 empty cells
    expect(rows[36]).toEqual([5, 4, 3, 2, 1, null, null, null, null, null])
  })

  it('calculates stats accurately for sample, empty, and full sets', () => {
    const empty = calculateSavingsStats(new Set())
    expect(empty.totalSaved).toBe(0)
    expect(empty.remainingAmount).toBe(66795)
    expect(empty.completedCount).toBe(0)
    expect(empty.remainingCount).toBe(365)
    expect(empty.isAllComplete).toBe(false)

    const sample = calculateSavingsStats(new Set([365, 364, 363]))
    expect(sample.totalSaved).toBe(1092)
    expect(sample.remainingAmount).toBe(66795 - 1092)
    expect(sample.completedCount).toBe(3)
    expect(sample.remainingCount).toBe(362)

    const full = calculateSavingsStats(new Set(numbers))
    expect(full.totalSaved).toBe(66795)
    expect(full.remainingAmount).toBe(0)
    expect(full.completedCount).toBe(365)
    expect(full.remainingCount).toBe(0)
    expect(full.percentage).toBe(100)
    expect(full.isAllComplete).toBe(true)
  })

  it('filters completed and pending while preserving descending order', () => {
    const completed = new Set([365, 200, 1])
    expect(filterChallengeNumbers(numbers, completed, 'all')).toEqual(numbers)
    expect(filterChallengeNumbers(numbers, completed, 'completed')).toEqual([365, 200, 1])
    const pending = filterChallengeNumbers(numbers, completed, 'pending')
    expect(pending).toHaveLength(362)
    expect(pending[0]).toBe(364)
    expect(pending[pending.length - 1]).toBe(2)
  })

  it('formats money in Indian rupee style', () => {
    expect(formatRupees(66795)).toBe('₹66,795')
    expect(formatRupees(1092)).toBe('₹1,092')
    expect(formatRupees(0)).toBe('₹0')
  })
})
