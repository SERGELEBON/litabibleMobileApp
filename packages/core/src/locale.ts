/** UI locales supported by LitaBible (same as the website). */
export type Locale = 'en' | 'fr' | 'es'

export const LOCALES: readonly Locale[] = ['fr', 'en', 'es'] as const

export function isLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'fr' || value === 'es'
}
