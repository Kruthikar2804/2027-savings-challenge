import type { SavingsActivity } from '../types/database'
import { formatLocalDate, formatLocalTime } from './savings'

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return ''
  const str = String(value)
  // Protect against CSV formula injection in spreadsheet apps
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`
  }
  return safe
}

export function buildHistoryCsv(rows: SavingsActivity[]): string {
  const header = ['Amount (INR)', 'Action', 'Date', 'Time', 'Total After (INR)']
  const lines = [header.map(escapeCsvCell).join(',')]

  for (const row of rows) {
    const amountLabel = row.action === 'reset' || row.number === null ? 'All' : row.number
    const actionLabel =
      row.action === 'saved' ? 'Saved' : row.action === 'undone' ? 'Undone' : 'Reset'
    const values = [
      amountLabel,
      actionLabel,
      formatLocalDate(row.created_at),
      formatLocalTime(row.created_at),
      row.total_after,
    ]
    lines.push(values.map(escapeCsvCell).join(','))
  }

  return lines.join('\r\n')
}

export function downloadHistoryCsv(rows: SavingsActivity[], filename = '2027-savings-history.csv') {
  const csv = buildHistoryCsv(rows)
  // Prefix UTF-8 BOM so Excel opens cleanly
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
