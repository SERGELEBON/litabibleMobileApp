import type { Locale } from '@litabible/core'

/** The app always starts in English; the reader picks another language on first launch. */
export const DEFAULT_LOCALE: Locale = 'en'

/** Default text version per UI language — public-domain versions served by litabible.com. */
export const DEFAULT_VERSION_BY_LOCALE: Record<Locale, string> = {
  fr: 'LSG',
  en: 'BSB',
  es: 'RVR09',
}

export const DEFAULT_POSITION = { bookId: 43, chapter: 1 } as const // John 1
