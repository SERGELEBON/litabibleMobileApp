import { describe, expect, it } from 'vitest'
import { groupBibleLanguages, pickVersionForLanguage } from './languages'
import { PSALMS_WITH_SHIFTED_VERSES, verseOfTheDay, VERSE_OF_THE_DAY_COUNT } from './verse-of-the-day'
import { getBook, isValidChapter } from './canon'
import type { AudioBible, VersionsCatalog } from '../schemas'

const catalog: VersionsCatalog = {
  versions: [
    { id: 'LSG', name: 'Louis Segond', language: 'fr', ntOnly: false },
    { id: 'WOLNT', name: 'Injiil', language: 'wo', ntOnly: true },
    { id: 'WOLMBS', name: 'Kàddug Yàlla', language: 'wo', ntOnly: false },
    { id: 'AKCB', name: 'Akuapem Twi', language: 'tw', ntOnly: false },
    { id: 'ASCB', name: 'Asante Twi', language: 'tw', ntOnly: false },
    { id: 'XYZ', name: 'Unlisted', language: 'zz', ntOnly: false },
  ],
  languageNames: { fr: 'Français', wo: 'Wolof', tw: 'Twi (Akan)' },
  languageOrder: ['fr', 'tw', 'wo', 'de'],
}
const audios: AudioBible[] = [
  { id: 'ASCB-AUDIO', name: 'Asante Twi', narrator: 'Biblica', language: 'tw', ntOnly: false, textVersionId: 'ASCB' },
]

describe('groupBibleLanguages', () => {
  const langs = groupBibleLanguages(catalog, audios)

  it('keeps the website order, appends unlisted languages, then film-only local languages', () => {
    const codes = langs.map((l) => l.code)
    expect(codes.slice(0, 4)).toEqual(['fr', 'tw', 'wo', 'zz'])
    expect(codes).not.toContain('de') // no text version: skipped
    expect(codes).toEqual(expect.arrayContaining(['mos', 'dyu', 'bci', 'any', 'bev', 'btg', 'goa', 'gaa']))
  })

  it('gives film-only languages no text but a Jesus Film audio language', () => {
    const moore = langs.find((l) => l.code === 'mos')!
    expect(moore).toMatchObject({ name: 'Mooré', versions: [], local: true, arclightLanguageId: 2028 })
    expect(pickVersionForLanguage(moore)).toBeUndefined()
    expect(langs.find((l) => l.code === 'tw')!.arclightLanguageId).toBe(20525)
  })

  it('flags local languages and attaches recordings', () => {
    expect(langs.find((l) => l.code === 'fr')!.local).toBe(false)
    const twi = langs.find((l) => l.code === 'tw')!
    expect(twi.local).toBe(true)
    expect(twi.name).toBe('Twi (Akan)')
    expect(twi.recordings.map((a) => a.id)).toEqual(['ASCB-AUDIO'])
    expect(langs.find((l) => l.code === 'zz')!.name).toBe('zz')
  })
})

describe('pickVersionForLanguage', () => {
  const langs = groupBibleLanguages(catalog, audios)
  const twi = langs.find((l) => l.code === 'tw')!
  const wolof = langs.find((l) => l.code === 'wo')!

  it('keeps the current version when it is in the language', () => {
    expect(pickVersionForLanguage(twi, 'AKCB')?.id).toBe('AKCB')
  })
  it('prefers a version that has a recording', () => {
    expect(pickVersionForLanguage(twi, 'LSG')?.id).toBe('ASCB')
  })
  it('prefers a complete Bible over a New Testament only', () => {
    expect(pickVersionForLanguage(wolof)?.id).toBe('WOLMBS')
  })
})

describe('verseOfTheDay', () => {
  it('is stable for a date and changes the next day', () => {
    expect(verseOfTheDay('2026-11-27')).toEqual(verseOfTheDay('2026-11-27'))
    expect(verseOfTheDay('2026-11-28')).not.toEqual(verseOfTheDay('2026-11-27'))
  })

  it('only returns valid references over a full rotation', () => {
    const start = Date.UTC(2026, 0, 1)
    const seen = new Set<string>()
    for (let i = 0; i < VERSE_OF_THE_DAY_COUNT; i++) {
      const iso = new Date(start + i * 86_400_000).toISOString().slice(0, 10)
      const v = verseOfTheDay(iso)
      expect(getBook(v.bookId)).toBeDefined()
      expect(isValidChapter(v)).toBe(true)
      expect(v.verse).toBeGreaterThan(0)
      // Same verse number in French and English Bibles.
      if (v.bookId === 19) expect(PSALMS_WITH_SHIFTED_VERSES).not.toContain(v.chapter)
      seen.add(`${v.bookId}.${v.chapter}.${v.verse}`)
    }
    expect(seen.size).toBe(VERSE_OF_THE_DAY_COUNT)
  })
})
