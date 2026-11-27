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
  /** Jesus Film Project language id: films / audio in this language (free). */
  arclightLanguageId?: number
}

/** International languages; every other catalogue language is shown as a local language. */
const INTERNATIONAL = new Set(['fr', 'en', 'es', 'de', 'pt', 'it'])

/** Languages announced on the website, not yet available (website `COMING_SOON`). */
export const COMING_SOON_LANGUAGES: readonly string[] = ['Ga', 'Dioula', 'Baoulé', 'Mooré', 'Bambara']

/**
 * Jesus Film Project (Arclight) audio languages of the catalogue languages:
 * the JESUS film and other Bible films are dubbed in them (free, no key).
 * Ids checked on api.arclight.org/v2/media-languages?iso3=…
 */
const ARCLIGHT_BY_CODE: Readonly<Record<string, number>> = {
  fr: 496,
  en: 529,
  es: 21028,
  tw: 20525,
  ee: 5331,
  yo: 1308,
  ig: 9774,
  ha: 1341,
  wo: 7897,
  sus: 5470,
}

/**
 * Local languages with no free Bible text yet (copyrighted or not digitised)
 * but with Bible films / audio in the language. Names as used in West Africa.
 */
export const FILM_ONLY_LANGUAGES: readonly { code: string; name: string; arclightLanguageId: number }[] = [
  { code: 'mos', name: 'Mooré', arclightLanguageId: 2028 },
  { code: 'dyu', name: 'Dioula (Jula)', arclightLanguageId: 2104 },
  { code: 'bci', name: 'Baoulé', arclightLanguageId: 16107 },
  { code: 'any', name: 'Agni (Anyin)', arclightLanguageId: 5333 },
  { code: 'bev', name: 'Bété (Daloa)', arclightLanguageId: 16103 },
  { code: 'btg', name: 'Bété (Gagnoa)', arclightLanguageId: 16098 },
  { code: 'goa', name: 'Gouro', arclightLanguageId: 16064 },
  { code: 'gxx', name: 'Guéré', arclightLanguageId: 16048 },
  { code: 'adj', name: 'Adjoukrou', arclightLanguageId: 16116 },
  { code: 'abi', name: 'Abidji', arclightLanguageId: 15909 },
  { code: 'ebr', name: 'Ébrié', arclightLanguageId: 16074 },
  { code: 'gaa', name: 'Ga', arclightLanguageId: 27152 },
  { code: 'bam', name: 'Bambara', arclightLanguageId: 2075 },
  // Other languages of Côte d'Ivoire (JESUS film; ids checked on api.arclight.org).
  { code: 'abu', name: 'Abouré', arclightLanguageId: 16117 },
  { code: 'avi', name: 'Avikam', arclightLanguageId: 16111 },
  { code: 'bjw', name: 'Bakwé', arclightLanguageId: 184847 },
  { code: 'dnj', name: 'Dan (Yacouba)', arclightLanguageId: 5462 },
  { code: 'gud', name: 'Dida (Yocoboué)', arclightLanguageId: 16052 },
  { code: 'dyi', name: 'Djimini', arclightLanguageId: 16084 },
  { code: 'ggu', name: 'Gagou', arclightLanguageId: 98306 },
  { code: 'god', name: 'Godié', arclightLanguageId: 184596 },
  { code: 'kzc', name: 'Koulango (Bondoukou)', arclightLanguageId: 5257 },
  { code: 'nku', name: 'Koulango (Bouna)', arclightLanguageId: 5224 },
  { code: 'ted', name: 'Kroumen (Tépo)', arclightLanguageId: 100677 },
  { code: 'lob', name: 'Lobi', arclightLanguageId: 143751 },
  { code: 'emk', name: 'Malinké (Maninka)', arclightLanguageId: 5450 },
  { code: 'moa', name: 'Mwan', arclightLanguageId: 143863 },
  { code: 'nzi', name: 'Nzema', arclightLanguageId: 5213 },
  { code: 'sef', name: 'Sénoufo (Cebaara)', arclightLanguageId: 15990 },
  { code: 'sev', name: 'Sénoufo (Nyarafolo)', arclightLanguageId: 102234 },
  { code: 'tgw', name: 'Tagbana', arclightLanguageId: 53417 },
  { code: 'neb', name: 'Toura', arclightLanguageId: 102103 },
  { code: 'wob', name: 'Wobé (Wè du Nord)', arclightLanguageId: 143058 },
]

/**
 * Groups the catalogue by language, in the website order (`languageOrder`),
 * with the matching audio recordings and films, then the film-only local
 * languages. Languages with neither text nor films are skipped.
 */
export function groupBibleLanguages(catalog: VersionsCatalog, audios: readonly AudioBible[] = []): BibleLanguage[] {
  const codes = [...catalog.languageOrder]
  for (const v of catalog.versions) if (!codes.includes(v.language)) codes.push(v.language)
  const withText: BibleLanguage[] = codes
    .map((code) => ({
      code,
      name: catalog.languageNames[code] ?? code,
      versions: catalog.versions.filter((v) => v.language === code),
      recordings: audios.filter((a) => a.language === code),
      local: !INTERNATIONAL.has(code),
      arclightLanguageId: ARCLIGHT_BY_CODE[code],
    }))
    .filter((l) => l.versions.length > 0)
  const filmOnly: BibleLanguage[] = FILM_ONLY_LANGUAGES.filter((l) => !withText.some((t) => t.code === l.code)).map((l) => ({
    ...l,
    versions: [],
    recordings: [],
    local: true,
  }))
  return [...withText, ...filmOnly]
}

/**
 * Version to open when a language is chosen: the reader's current version if
 * it is already in that language, else the first one with a recording (so
 * "Listen" works), else the first complete Bible, else the first version.
 */
export function pickVersionForLanguage(language: BibleLanguage, currentVersionId?: string): BibleVersion | undefined {
  const current = language.versions.find((v) => v.id === currentVersionId)
  if (current) return current
  const withAudio = language.versions.find((v) => language.recordings.some((a) => a.textVersionId === v.id))
  return withAudio ?? language.versions.find((v) => !v.ntOnly) ?? language.versions[0]
}
