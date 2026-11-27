import { z } from 'zod'
import { ApiClient, type ApiConfig } from '../client'
import type { BibleVersion, Chapter } from '../schemas'
import { getBook } from './canon'

/*
 * Freely licensed Bibles from eBible.org, served as JSON by the "Free Use
 * Bible API" (https://bible.helloao.org, no key). Used for local languages
 * the LitaBible website API does not carry yet. Only translations whose
 * licence allows redistribution are listed; they are shown unmodified with
 * their attribution (licence: attribution, non-commercial, no derivatives).
 */

export const OPEN_BIBLE_HOST = 'bible.helloao.org'

export interface OpenBibleVersion extends BibleVersion {
  /** Translation id on bible.helloao.org. */
  openBibleId: string
}

export const OPEN_BIBLE_VERSIONS: readonly OpenBibleVersion[] = [
  {
    id: 'SUS',
    name: 'Soso Kitaabuie (Tawureta, Yabura, Inyila)',
    language: 'sus',
    ntOnly: false,
    openBibleId: 'sus_pbt',
    attribution: '© 2015 Mission Évangélique Réformée Néerlandaise · eBible.org (CC BY-NC-ND)',
  },
  {
    id: 'YRE',
    name: "Bali -le 'fluba 'trɛ (Yaouré, Nouveau Testament)",
    language: 'yre',
    ntOnly: true,
    openBibleId: 'yre_wbt',
    attribution: '© 1999 Wycliffe Bible Translators · eBible.org (CC BY-NC-ND)',
  },
]

/** Language names added to the catalogue for the open versions. */
export const OPEN_BIBLE_LANGUAGE_NAMES: Readonly<Record<string, string>> = {
  sus: 'Sosoxui (Soussou)',
  yre: 'Yaouré',
}

export function getOpenBibleVersion(versionId: string): OpenBibleVersion | undefined {
  return OPEN_BIBLE_VERSIONS.find((v) => v.id === versionId)
}

// Chapter content: verses mix plain strings with formatted runs and footnote markers.
const InlineSchema = z.union([
  z.string(),
  z.object({ text: z.string() }).passthrough(),
  z.object({ noteId: z.number() }).passthrough(),
  z.object({ lineBreak: z.boolean() }).passthrough(),
  z.object({}).passthrough(),
])
const ItemSchema = z
  .object({
    type: z.string(),
    number: z.number().int().optional(),
    content: z.array(InlineSchema).optional(),
  })
  .passthrough()

const OpenChapterSchema = z.object({
  book: z.object({ name: z.string() }).passthrough(),
  chapter: z.object({ number: z.number().int(), content: z.array(ItemSchema) }).passthrough(),
})

/** Plain verse text: keeps text runs, drops footnote markers and layout items. */
export function flattenInline(content: readonly z.infer<typeof InlineSchema>[]): string {
  return content
    .map((part) => {
      if (typeof part === 'string') return part
      if ('text' in part && typeof part.text === 'string') return part.text
      if ('lineBreak' in part) return ' '
      return ''
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
}

export class OpenBibleClient {
  private readonly client: ApiClient

  /** No LitaBible identity headers are sent to this third-party host. */
  constructor({ timeout, fetch }: Pick<ApiConfig, 'timeout' | 'fetch'> = {}) {
    this.client = new ApiClient({ apiHost: OPEN_BIBLE_HOST, timeout, fetch })
  }

  async getChapter(version: OpenBibleVersion, bookId: number, chapter: number, { signal }: { signal?: AbortSignal } = {}): Promise<Chapter> {
    const book = getBook(bookId)
    if (!book) throw new RangeError(`Invalid book ${bookId}`)
    const data = await this.client.get(`/api/${version.openBibleId}/${book.usfm}/${chapter}.json`, OpenChapterSchema, { signal })
    const verses = data.chapter.content
      .filter((item) => item.type === 'verse' && item.number !== undefined)
      .map((item) => ({ verse: item.number!, text: flattenInline(item.content ?? []) }))
      .filter((v) => v.text.length > 0)
    return {
      reference: `${data.book.name} ${data.chapter.number}`,
      book: data.book.name,
      chapter: data.chapter.number,
      verses,
      translation: version.id,
      source: OPEN_BIBLE_HOST,
    }
  }
}
