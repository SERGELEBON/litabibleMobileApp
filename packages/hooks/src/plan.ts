import { useMemo } from 'react'
import {
  getDayInfo,
  getMonthCalendarLocalized,
  localizeDayInfo,
  type DayInfo,
  type Locale,
} from '@litabible/core'

/** Reading-plan entry of a date (pure, deterministic — same on every device). */
export function useDailyReading(dateISO: string, locale: Locale): DayInfo {
  return useMemo(() => localizeDayInfo(getDayInfo(dateISO), locale), [dateISO, locale])
}

/** Localized reading plan for a whole month (1-indexed month). */
export function useMonthCalendar(year: number, month: number, locale: Locale): DayInfo[] {
  return useMemo(() => getMonthCalendarLocalized(year, month, locale), [year, month, locale])
}
