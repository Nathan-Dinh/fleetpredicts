/** Parses a YYYY-MM-DD string as a local date (prevents UTC timezone offset shifting the day) */
const parseLocal = (dateStr: string) => new Date(dateStr + 'T00:00:00')

/** "Jan" — from a YYYY-MM-DD string */
export function getMonthShort(dateStr: string): string {
  return parseLocal(dateStr).toLocaleDateString('en-US', { month: 'short' })
}

/** Day-of-month number — from a YYYY-MM-DD string */
export function getDay(dateStr: string): number {
  return parseLocal(dateStr).getDate()
}

/** Full year — from a YYYY-MM-DD string */
export function getYear(dateStr: string): number {
  return parseLocal(dateStr).getFullYear()
}

/** { month: "Jan", day: 15, year: 2024 } — from a YYYY-MM-DD string */
export function parseDateParts(dateStr: string): { month: string; day: number; year: number } {
  const date = parseLocal(dateStr)
  return {
    month: date.toLocaleDateString('en-US', { month: 'short' }),
    day: date.getDate(),
    year: date.getFullYear(),
  }
}

/** "Jan 15, 2024" — from a YYYY-MM-DD string */
export function formatLocalDate(dateStr: string): string {
  return parseLocal(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

/** "Jan 15, 2024" — from an ISO datetime string */
export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

/** "Jan 15, 2024 10:30 AM" — from an ISO datetime string */
export function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr)
  return (
    date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
    ' ' +
    date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  )
}

/** "Jan 15" — from an ISO datetime string */
export function formatDateMonthDay(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
