import type { AudioBible, BibleVersion, VersionsCatalog } from '../schemas'

/** A Bible language of the catalogue, with what can be read and heard in it. */
export interface BibleLanguage {
  /** Language code of the API (fr, en, tw, ee, yo…). */
  code: string
  /** Name in the language itself (Twi (Akan), Yorùbá…), from the API. */
  name: string
  versions: BibleVersion[]
  recordings: AudioBible[]
  /** African / local language (vs. international: fr, en, es, de). */
  local: boolean
}

/** International languages; every other catalogue language is shown as a local language. */
const INTERNATIONAL = new Set(['fr', 'en', 'es', 'de', 'pt', 'it'])

/** Languages announced on the website, not yet available (website `COMING_SOON`). */
export const COMING_SOON_LANGUAGES: readonly string[] = ['Ga', 'Dioula', 'Baoulé', 'Mooré', 'Bambara']

/**
 * Groups the catalogue by language, in the website order (`languageOrder`),
 * with the matching audio recordings. Languages without any text version are skipped.
 */
export function groupBibleLanguages(catalog: VersionsCatalog, audios: readonly AudioBible[] = []): BibleLanguage[] {
  const codes = [...catalog.languageOrder]
  for (const v of catalog.versions) if (!codes.includes(v.language)) codes.push(v.language)
  return codes
    .map((code) => ({
      code,
      name: catalog.languageNames[code] ?? code,
      versions: catalog.versions.filter((v) => v.language === code),
      recordings: audios.filter((a) => a.language === code),
      local: !INTERNATIONAL.has(code),
    }))
    .filter((l) => l.versions.length > 0)
}

/**
 * Version to open when a language is chosen: the reader's current version if
 * it is already in that language, else the first one with a recording (so
 * "Listen" works), else the first complete Bible, else the first version.
 */
export function pickVersionForLanguage(language: BibleLanguage, currentVersionId?: string): BibleVersion {
  const current = language.versions.find((v) => v.id === currentVersionId)
  if (current) return current
  const withAudio = language.versions.find((v) => language.recordings.some((a) => a.textVersionId === v.id))
  return withAudio ?? language.versions.find((v) => !v.ntOnly) ?? language.versions[0]!
}
