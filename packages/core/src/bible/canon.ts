import type { Locale } from '../locale'
import { bookNames, newTestamentBooks, oldTestamentBooks } from './bible-books'

export type Testament = 'OT' | 'NT'

/** One book of the 66-book protocanon. `id` is the 1..66 number used by the website API. */
export interface CanonBook {
  id: number
  /** USFM code (GEN, JHN…), the same identifiers YouVersion uses for passages. */
  usfm: string
  /** Website slug (genesis, jean…), key of `bookNames`. */
  slug: string
  chapters: number
  testament: Testament
  abbreviation: string
  names: { en: string; fr: string; es: string }
}

const USFM: readonly string[] = [
  'GEN', 'EXO', 'LEV', 'NUM', 'DEU', 'JOS', 'JDG', 'RUT', '1SA', '2SA',
  '1KI', '2KI', '1CH', '2CH', 'EZR', 'NEH', 'EST', 'JOB', 'PSA', 'PRO',
  'ECC', 'SNG', 'ISA', 'JER', 'LAM', 'EZK', 'DAN', 'HOS', 'JOL', 'AMO',
  'OBA', 'JON', 'MIC', 'NAM', 'HAB', 'ZEP', 'HAG', 'ZEC', 'MAL', 'MAT',
  'MRK', 'LUK', 'JHN', 'ACT', 'ROM', '1CO', '2CO', 'GAL', 'EPH', 'PHP',
  'COL', '1TH', '2TH', '1TI', '2TI', 'TIT', 'PHM', 'HEB', 'JAS', '1PE',
  '2PE', '1JN', '2JN', '3JN', 'JUD', 'REV',
]

export const BOOKS: readonly CanonBook[] = [...oldTestamentBooks, ...newTestamentBooks]
  .filter((b): b is typeof b & { bollsBookId: number } => typeof b.bollsBookId === 'number')
  .sort((a, b) => a.bollsBookId - b.bollsBookId)
  .map((b) => ({
    id: b.bollsBookId,
    usfm: USFM[b.bollsBookId - 1] ?? '',
    slug: b.id,
    chapters: b.chapters,
    testament: b.testament === 'NT' ? 'NT' : 'OT',
    abbreviation: b.abbreviation,
    names: bookNames[b.id] ?? { en: b.name, fr: b.name, es: b.name },
  }))

export const OLD_TESTAMENT = BOOKS.filter((b) => b.testament === 'OT')
export const NEW_TESTAMENT = BOOKS.filter((b) => b.testament === 'NT')

const BY_ID = new Map(BOOKS.map((b) => [b.id, b]))
const BY_USFM = new Map(BOOKS.map((b) => [b.usfm, b]))

export function getBook(id: number): CanonBook | undefined {
  return BY_ID.get(id)
}

export function getBookByUsfm(usfm: string): CanonBook | undefined {
  return BY_USFM.get(usfm.toUpperCase())
}

export function bookName(id: number, locale: Locale): string {
  const book = BY_ID.get(id)
  return book ? book.names[locale] || book.names.en : `#${id}`
}

export interface ChapterRef {
  bookId: number
  chapter: number
}

/** Previous / next chapter across book boundaries (null at Genesis 1 / Revelation 22). */
export function getAdjacentChapter(ref: ChapterRef, direction: 'previous' | 'next'): ChapterRef | null {
  const book = BY_ID.get(ref.bookId)
  if (!book) return null
  if (direction === 'next') {
    if (ref.chapter < book.chapters) return { bookId: book.id, chapter: ref.chapter + 1 }
    const nextBook = BY_ID.get(book.id + 1)
    return nextBook ? { bookId: nextBook.id, chapter: 1 } : null
  }
  if (ref.chapter > 1) return { bookId: book.id, chapter: ref.chapter - 1 }
  const prevBook = BY_ID.get(book.id - 1)
  return prevBook ? { bookId: prevBook.id, chapter: prevBook.chapters } : null
}

/** True when the chapter exists in the canon. */
export function isValidChapter(ref: ChapterRef): boolean {
  const book = BY_ID.get(ref.bookId)
  return !!book && Number.isInteger(ref.chapter) && ref.chapter >= 1 && ref.chapter <= book.chapters
}

/**
 * Stable, version-scoped verse key in USFM notation — e.g. `LSG:JHN.3.16`.
 * Used for highlights and sharing (same idea as YouVersion passage ids).
 */
export function verseKey(versionId: string, bookId: number, chapter: number, verse: number): string {
  const usfm = BY_ID.get(bookId)?.usfm ?? String(bookId)
  return `${versionId}:${usfm}.${chapter}.${verse}`
}

/** Human reference such as "Jean 3:16" or "Jean 3:16-18". */
export function formatReference(
  locale: Locale,
  bookId: number,
  chapter: number,
  verses?: readonly number[],
): string {
  const base = `${bookName(bookId, locale)} ${chapter}`
  if (!verses || verses.length === 0) return base
  const sorted = [...verses].sort((a, b) => a - b)
  const parts: string[] = []
  let start = sorted[0]!
  let prev = start
  for (const v of sorted.slice(1)) {
    if (v === prev + 1) {
      prev = v
      continue
    }
    parts.push(start === prev ? `${start}` : `${start}-${prev}`)
    start = v
    prev = v
  }
  parts.push(start === prev ? `${start}` : `${start}-${prev}`)
  return `${base}:${parts.join(',')}`
}

/** Standard OSIS book codes, 1..66 (used by the Jesus Film / Arclight citations). */
const OSIS: readonly string[] = [
  'Gen', 'Exod', 'Lev', 'Num', 'Deut', 'Josh', 'Judg', 'Ruth', '1Sam', '2Sam',
  '1Kgs', '2Kgs', '1Chr', '2Chr', 'Ezra', 'Neh', 'Esth', 'Job', 'Ps', 'Prov',
  'Eccl', 'Song', 'Isa', 'Jer', 'Lam', 'Ezek', 'Dan', 'Hos', 'Joel', 'Amos',
  'Obad', 'Jonah', 'Mic', 'Nah', 'Hab', 'Zeph', 'Hag', 'Zech', 'Mal', 'Matt',
  'Mark', 'Luke', 'John', 'Acts', 'Rom', '1Cor', '2Cor', 'Gal', 'Eph', 'Phil',
  'Col', '1Thess', '2Thess', '1Tim', '2Tim', 'Titus', 'Phlm', 'Heb', 'Jas', '1Pet',
  '2Pet', '1John', '2John', '3John', 'Jude', 'Rev',
]
const BY_OSIS = new Map(OSIS.map((code, i) => [code.toLowerCase(), i + 1]))

export function osisToBookId(osis: string): number | undefined {
  return BY_OSIS.get(osis.trim().toLowerCase())
}
