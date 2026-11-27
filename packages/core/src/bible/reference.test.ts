import { describe, expect, it } from 'vitest'
import { parseReference, resolveBookId } from './reference'
import { BOOKS, formatReference, getAdjacentChapter, verseKey } from './canon'

describe('canon', () => {
  it('has the 66 books with USFM codes in order', () => {
    expect(BOOKS).toHaveLength(66)
    expect(BOOKS[0]).toMatchObject({ id: 1, usfm: 'GEN', chapters: 50 })
    expect(BOOKS[42]).toMatchObject({ id: 43, usfm: 'JHN', chapters: 21 })
    expect(BOOKS[65]).toMatchObject({ id: 66, usfm: 'REV', testament: 'NT' })
  })

  it('walks chapters across book boundaries', () => {
    expect(getAdjacentChapter({ bookId: 1, chapter: 50 }, 'next')).toEqual({ bookId: 2, chapter: 1 })
    expect(getAdjacentChapter({ bookId: 2, chapter: 1 }, 'previous')).toEqual({ bookId: 1, chapter: 50 })
    expect(getAdjacentChapter({ bookId: 1, chapter: 1 }, 'previous')).toBeNull()
    expect(getAdjacentChapter({ bookId: 66, chapter: 22 }, 'next')).toBeNull()
  })

  it('builds version-scoped USFM verse keys and references', () => {
    expect(verseKey('LSG', 43, 3, 16)).toBe('LSG:JHN.3.16')
    expect(formatReference('fr', 43, 3, [18, 16, 17, 20])).toBe('Jean 3:16-18,20')
  })
})

describe('resolveBookId', () => {
  it.each([
    ['Jean', 43],
    ['john', 43],
    ['Jn', 43],
    ['Genèse', 1],
    ['genese', 1],
    ['Génesis', 1],
    ['1 Corinthiens', 46],
    ['1co', 46],
    ['Apocalypse', 66],
    ['Psaumes', 19],
    ['JHN', 43],
    ['43', 43],
  ])('%s → %i', (input, id) => {
    expect(resolveBookId(input)).toBe(id)
  })

  it('returns null for unknown books', () => {
    expect(resolveBookId('lumière')).toBeNull()
    expect(resolveBookId(67)).toBeNull()
  })
})

describe('parseReference', () => {
  it('parses chapter and verse ranges', () => {
    expect(parseReference('Jean 3:16')).toEqual({ bookId: 43, chapter: 3, verseStart: 16, verseEnd: 16 })
    expect(parseReference('jn 3,16-18')).toEqual({ bookId: 43, chapter: 3, verseStart: 16, verseEnd: 18 })
    expect(parseReference('1 Co 13')).toEqual({ bookId: 46, chapter: 13 })
    expect(parseReference('Psaume 23')).toEqual({ bookId: 19, chapter: 23 })
    expect(parseReference('Genèse')).toEqual({ bookId: 1, chapter: 1 })
  })

  it('returns null for free text and impossible chapters', () => {
    expect(parseReference('lumière')).toBeNull()
    expect(parseReference('amour de Dieu')).toBeNull()
    expect(parseReference('Jean 22')).toBeNull()
  })
})

describe('reading plan', () => {
  it('maps a date to the same reading whatever the device timezone', async () => {
    const { getReadingForDate, readingPlan } = await import('../liturgy/reading-plan')
    const a = getReadingForDate('2026-11-27')
    // 1970-01-01 is day 0 of the cycle
    expect(getReadingForDate('1970-01-01')).toBe(readingPlan[0])
    expect(readingPlan.indexOf(a)).toBe(Math.floor(Date.UTC(2026, 10, 27) / 86_400_000) % readingPlan.length)
  })
})
