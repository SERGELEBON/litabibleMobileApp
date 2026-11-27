import { getBookByUsfm } from './canon'

/** One verse of the day: book (1..66), chapter, verse. */
export interface VerseOfTheDay {
  bookId: number
  chapter: number
  verse: number
}

/*
 * Curated rotation of well-known, self-contained verses (encouragement,
 * promises, prayer). References only: the text is read in the reader's own
 * version, so the rotation works for every language of the catalogue.
 *
 * Psalms whose title is numbered as verse 1 in French Bibles (Louis Segond…)
 * are excluded: their verse numbers differ by one from English Bibles
 * (e.g. Ps 46:1 is the title "Au chef des chantres…" in LSG).
 */
/** Psalms with a separately numbered title in Louis Segond (verse numbers shifted). */
export const PSALMS_WITH_SHIFTED_VERSES: readonly number[] = [
  3, 4, 5, 6, 7, 8, 9, 12, 18, 19, 20, 21, 22, 30, 31, 34, 36, 38, 39, 40, 41, 42, 44, 45, 46, 47, 48, 49, 51,
  52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 67, 68, 69, 70, 75, 76, 77, 80, 81, 83, 84, 85, 88,
  89, 92, 102, 108, 140, 142,
]
const ROTATION: readonly (readonly [usfm: string, chapter: number, verse: number])[] = [
  ['JHN', 3, 16], ['PSA', 23, 1], ['PHP', 4, 13], ['JER', 29, 11], ['ROM', 8, 28],
  ['PRO', 3, 5], ['ISA', 41, 10], ['MAT', 11, 28], ['JOS', 1, 9], ['PSA', 118, 24],
  ['2TI', 1, 7], ['ROM', 12, 2], ['GAL', 5, 22], ['HEB', 11, 1], ['1CO', 13, 4],
  ['PSA', 119, 105], ['MAT', 6, 33], ['ISA', 40, 31], ['JHN', 14, 6], ['ROM', 15, 13],
  ['PHP', 4, 6], ['1PE', 5, 7], ['PSA', 37, 4], ['LAM', 3, 22], ['EPH', 2, 8],
  ['JHN', 16, 33], ['2CO', 5, 17], ['PSA', 27, 1], ['MIC', 6, 8], ['JAS', 1, 5],
  ['1JN', 4, 19], ['ZEP', 3, 17], ['MAT', 5, 14], ['DEU', 31, 6], ['ISA', 40, 29],
  ['ROM', 5, 8], ['ISA', 26, 3], ['JHN', 15, 5], ['COL', 3, 23], ['PSA', 91, 1],
  ['HEB', 13, 8], ['PRO', 16, 3], ['1TH', 5, 16], ['MAT', 28, 20], ['ISA', 43, 2],
  ['PSA', 121, 1], ['ROM', 10, 9], ['EPH', 3, 20], ['NUM', 6, 24], ['JHN', 8, 12],
  ['2CO', 12, 9], ['PSA', 139, 14], ['HEB', 4, 16], ['1JN', 1, 9], ['ISA', 9, 6],
  ['MAT', 7, 7], ['PSA', 16, 11], ['GAL', 2, 20], ['JAS', 1, 17], ['PSA', 103, 2],
  ['ROM', 8, 38], ['JHN', 11, 25], ['PRO', 18, 10], ['PHP', 1, 6], ['2CO', 4, 16],
  ['1CO', 10, 13], ['ISA', 55, 8], ['MRK', 11, 24], ['EPH', 6, 10], ['PSA', 145, 18],
  ['JHN', 13, 34], ['ROM', 12, 12], ['HEB', 12, 1], ['PSA', 100, 5], ['2CH', 7, 14],
]

const DAY_MS = 24 * 60 * 60 * 1000

/** Same verse for everyone on a given calendar day (local date `YYYY-MM-DD`). */
export function verseOfTheDay(isoDate: string): VerseOfTheDay {
  const [y, m, d] = isoDate.split('-').map(Number) as [number, number, number]
  const dayNumber = Math.floor(Date.UTC(y, m - 1, d) / DAY_MS)
  const [usfm, chapter, verse] = ROTATION[((dayNumber % ROTATION.length) + ROTATION.length) % ROTATION.length]!
  return { bookId: getBookByUsfm(usfm)!.id, chapter, verse }
}

/** Number of distinct verses before the rotation repeats. */
export const VERSE_OF_THE_DAY_COUNT = ROTATION.length
