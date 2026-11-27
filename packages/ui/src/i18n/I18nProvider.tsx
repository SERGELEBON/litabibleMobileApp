import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import type { Locale } from '@litabible/core'
import { translations, type Dict } from './site-dictionaries'
import { mobileEn, mobileEs, mobileFr } from './mobile-dictionaries'

const DICTS: Record<Locale, Dict> = {
  en: { ...translations.en, ...mobileEn },
  fr: { ...translations.fr, ...mobileFr },
  es: { ...translations.es, ...mobileEs },
}

export type TranslateFn = (key: string, vars?: Record<string, string | number>) => string

/** Same lookup order as the website: locale → English → key (never crashes). */
export function translate(locale: Locale, key: string, vars?: Record<string, string | number>): string {
  const template = DICTS[locale][key] ?? DICTS.en[key] ?? key
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const v = vars[name]
    return v === undefined ? match : String(v)
  })
}

interface I18nValue {
  locale: Locale
  t: TranslateFn
}

const I18nContext = createContext<I18nValue>({
  locale: 'fr',
  t: (key, vars) => translate('fr', key, vars),
})

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = useCallback<TranslateFn>((key, vars) => translate(locale, key, vars), [locale])
  const value = useMemo(() => ({ locale, t }), [locale, t])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useT(): I18nValue {
  return useContext(I18nContext)
}

/** "vendredi 27 novembre 2026" — Intl is available in Hermes. */
/** Upper-case the first letter only ("vendredi 27 novembre" → "Vendredi 27 novembre"). */
export function capitalizeFirst(text: string): string {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1)
}

export function formatLongDate(iso: string, locale: Locale): string {
  const [y = 1970, m = 1, d = 1] = iso.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  try {
    return capitalizeFirst(
      new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date),
    )
  } catch {
    return iso
  }
}

export function formatMonthYear(year: number, month: number, locale: Locale): string {
  try {
    return capitalizeFirst(new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(new Date(year, month - 1, 1)))
  } catch {
    return `${month}/${year}`
  }
}
