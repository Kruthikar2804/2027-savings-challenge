import { describe, expect, it } from 'vitest'
import { buildHistoryCsv } from '../lib/csv'
import type { SavingsActivity } from '../types/database'

describe('History CSV export', () => {
  it('builds CSV header and rows for saved, undone, and reset entries', () => {
    const sample: SavingsActivity[] = [
      {
        id: '1',
        user_id: 'u1',
        number: 365,
        action: 'saved',
        total_after: 365,
        created_at: '2027-01-01T08:00:00.000Z',
      },
      {
        id: '2',
        user_id: 'u1',
        number: 365,
        action: 'undone',
        total_after: 0,
        created_at: '2027-01-01T09:00:00.000Z',
      },
      {
        id: '3',
        user_id: 'u1',
        number: null,
        action: 'reset',
        total_after: 0,
        created_at: '2027-01-02T10:00:00.000Z',
      },
    ]

    const csv = buildHistoryCsv(sample)
    const lines = csv.split('\r\n')
    expect(lines).toHaveLength(4)
    expect(lines[0]).toBe('Amount (INR),Action,Date,Time,Total After (INR)')
    expect(lines[1]).toContain('365,Saved,')
    expect(lines[1].endsWith(',365')).toBe(true)
    expect(lines[2]).toContain('365,Undone,')
    expect(lines[2].endsWith(',0')).toBe(true)
    expect(lines[3]).toContain('All,Reset,')
  })
})
