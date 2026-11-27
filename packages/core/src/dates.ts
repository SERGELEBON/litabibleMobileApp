/*
 * Local-calendar ISO dates (YYYY-MM-DD). The website stores `selectedDate` as
 * an ISO string; we do the same but always build it from the *local* date so
 * a user in Accra or Abidjan never sees "tomorrow" after 23:00 UTC drift.
 */

export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function todayISO(now: Date = new Date()): string {
  return toISODate(now)
}

export function parseISODate(iso: string): Date {
  const [y = 1970, m = 1, d = 1] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(iso: string, days: number): string {
  const date = parseISODate(iso)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

export function isValidISODate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false
  return toISODate(parseISODate(s)) === s
}
