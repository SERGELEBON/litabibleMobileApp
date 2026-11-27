import { BOOKS } from './canon'

/*
 * Book-name resolution, ported from the website (src/lib/bible-api.ts
 * `resolveBookId`) so that the app and the site accept exactly the same
 * inputs: numbers, English / French / Spanish names, common abbreviations,
 * accent- and case-insensitive.
 */

function ascii(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

function compact(s: string): string {
  return ascii(s.replace(/[\s.\-_/]/g, ''))
}

const ALIASES: readonly (readonly [string, number])[] = [
  ['genesis', 1], ['gen', 1], ['gn', 1],
  ['exodus', 2], ['exo', 2], ['ex', 2],
  ['leviticus', 3], ['lev', 3], ['lv', 3],
  ['numbers', 4], ['num', 4], ['nb', 4],
  ['deuteronomy', 5], ['deut', 5], ['dt', 5],
  ['joshua', 6], ['josh', 6], ['jos', 6],
  ['judges', 7], ['jdg', 7], ['jg', 7],
  ['ruth', 8], ['ru', 8], ['rt', 8],
  ['1samuel', 9], ['1sam', 9], ['1s', 9],
  ['2samuel', 10], ['2sam', 10], ['2s', 10],
  ['1kings', 11], ['1kgs', 11], ['1k', 11], ['1r', 11],
  ['2kings', 12], ['2kgs', 12], ['2k', 12], ['2r', 12],
  ['1chronicles', 13], ['1chron', 13], ['1ch', 13],
  ['2chronicles', 14], ['2chron', 14], ['2ch', 14],
  ['ezra', 15], ['ezr', 15], ['esd', 15],
  ['nehemiah', 16], ['neh', 16], ['ne', 16],
  ['esther', 17], ['est', 17], ['et', 17],
  ['job', 18], ['jb', 18],
  ['psalms', 19], ['psalm', 19], ['ps', 19], ['pss', 19], ['psaume', 19],
  ['proverbs', 20], ['prov', 20], ['pr', 20], ['pv', 20],
  ['ecclesiastes', 21], ['eccl', 21], ['qohelet', 21], ['qo', 21], ['ecclesiaste', 21],
  ['songofsolomon', 22], ['song', 22], ['sos', 22], ['cantique', 22], ['ct', 22],
  ['isaiah', 23], ['isa', 23], ['is', 23], ['es', 23],
  ['jeremiah', 24], ['jer', 24], ['jr', 24],
  ['lamentations', 25], ['lam', 25], ['la', 25],
  ['ezekiel', 26], ['ezek', 26], ['ez', 26],
  ['daniel', 27], ['dan', 27], ['da', 27], ['dn', 27],
  ['hosea', 28], ['hos', 28],
  ['joel', 29], ['jl', 29],
  ['amos', 30], ['am', 30],
  ['obadiah', 31], ['obad', 31], ['ob', 31], ['abd', 31],
  ['jonah', 32], ['jon', 32],
  ['micah', 33], ['mic', 33], ['mi', 33],
  ['nahum', 34], ['na', 34], ['nah', 34],
  ['habakkuk', 35], ['hab', 35], ['hb', 35],
  ['zephaniah', 36], ['zeph', 36], ['zp', 36], ['so', 36],
  ['haggai', 37], ['hag', 37], ['ag', 37],
  ['zechariah', 38], ['zech', 38], ['zc', 38], ['zac', 38],
  ['malachi', 39], ['mal', 39], ['ml', 39],
  ['matthew', 40], ['matt', 40], ['mt', 40],
  ['mark', 41], ['mk', 41], ['mc', 41],
  ['luke', 42], ['lk', 42], ['lc', 42],
  ['john', 43], ['jn', 43],
  ['acts', 44], ['act', 44], ['ac', 44],
  ['romans', 45], ['rom', 45], ['ro', 45], ['rm', 45],
  ['1corinthians', 46], ['1cor', 46], ['1co', 46],
  ['2corinthians', 47], ['2cor', 47], ['2co', 47],
  ['galatians', 48], ['gal', 48], ['ga', 48],
  ['ephesians', 49], ['eph', 49], ['ep', 49],
  ['philippians', 50], ['phil', 50], ['pp', 50], ['ph', 50],
  ['colossians', 51], ['col', 51], ['cl', 51],
  ['1thessalonians', 52], ['1thess', 52], ['1th', 52],
  ['2thessalonians', 53], ['2thess', 53], ['2th', 53],
  ['1timothy', 54], ['1tim', 54], ['1ti', 54], ['1tm', 54],
  ['2timothy', 55], ['2tim', 55], ['2ti', 55], ['2tm', 55],
  ['titus', 56], ['tit', 56], ['ti', 56], ['tt', 56],
  ['philemon', 57], ['phlm', 57], ['phm', 57],
  ['hebrews', 58], ['heb', 58], ['he', 58],
  ['james', 59], ['jas', 59], ['jm', 59], ['jc', 59],
  ['1peter', 60], ['1pet', 60], ['1pe', 60], ['1pi', 60], ['1p', 60],
  ['2peter', 61], ['2pet', 61], ['2pe', 61], ['2pi', 61], ['2p', 61],
  ['1john', 62], ['1jn', 62], ['1jo', 62], ['1j', 62],
  ['2john', 63], ['2jn', 63], ['2jo', 63], ['2j', 63],
  ['3john', 64], ['3jn', 64], ['3jo', 64], ['3j', 64],
  ['jude', 65], ['jd', 65],
  ['revelation', 66], ['rev', 66], ['re', 66], ['ap', 66],
]

const ALIAS_MAP: ReadonlyMap<string, number> = (() => {
  const out = new Map<string, number>()
  for (const [k, v] of ALIASES) out.set(compact(k), v)
  for (const book of BOOKS) {
    for (const name of [book.names.en, book.names.fr, book.names.es, book.abbreviation, book.usfm]) {
      if (name) out.set(compact(name), book.id)
    }
  }
  return out
})()

/** Resolve any book input (name / abbreviation / USFM / number) to its 1..66 id. */
export function resolveBookId(input: string | number): number | null {
  if (typeof input === 'number') return Number.isInteger(input) && input >= 1 && input <= 66 ? input : null
  const trimmed = input.trim()
  if (!trimmed) return null
  if (/^\d+$/.test(trimmed)) return resolveBookId(Number(trimmed))
  return ALIAS_MAP.get(compact(trimmed)) ?? null
}

export interface PassageReference {
  bookId: number
  chapter: number
  verseStart?: number
  verseEnd?: number
}

/**
 * Parse a typed reference such as "Jean 3:16", "jn 3,16-18", "1 Co 13",
 * "Psaume 23" or "Genèse". Returns null when the text is not a reference
 * (the caller should then run a full-text search, like the website does).
 */
export function parseReference(text: string): PassageReference | null {
  const m = text
    .trim()
    .match(/^((?:[1-3]\s*)?[^\d:,.]+?)\s*(\d{1,3})?(?:\s*[:,.]\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?)?\s*$/u)
  if (!m) return null
  const [, rawBook = '', rawChapter, rawStart, rawEnd] = m
  const bookId = resolveBookId(rawBook)
  if (!bookId) return null
  const book = BOOKS.find((b) => b.id === bookId)
  const chapter = rawChapter ? Number(rawChapter) : 1
  if (!book || chapter < 1 || chapter > book.chapters) return null
  const ref: PassageReference = { bookId, chapter }
  if (rawStart) {
    ref.verseStart = Number(rawStart)
    ref.verseEnd = rawEnd ? Math.max(Number(rawEnd), ref.verseStart) : ref.verseStart
  }
  return ref
}
