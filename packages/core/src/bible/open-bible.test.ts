import { describe, expect, it, vi } from 'vitest'
import { ApiClient } from '../client'
import { BibleClient, SEARCH_UNSUPPORTED } from '../clients'
import { OPEN_BIBLE_VERSIONS, OpenBibleClient, flattenInline } from './open-bible'

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }))

const susuJohn3 = {
  book: { name: 'Yaya' },
  chapter: {
    number: 3,
    content: [
      { type: 'heading', content: ['Isa nun Nikodemu'] },
      { type: 'line_break' },
      { type: 'verse', number: 1, content: ['Yuwifi kuntigi ', { text: 'Nikodemu', poem: 1 }, { noteId: 0 }, '.'] },
      { type: 'verse', number: 2, content: ['A naxa  siga', { lineBreak: true }, 'Isa xɔn ma.'] },
    ],
  },
}

describe('flattenInline', () => {
  it('keeps text runs, drops footnote markers and collapses spaces', () => {
    expect(flattenInline(['a  b', { text: 'c' }, { noteId: 3 }, { lineBreak: true }, 'd'])).toBe('a bc d')
  })
})

describe('OpenBibleClient', () => {
  it('maps a helloao chapter to the app Chapter shape', async () => {
    const fetch = vi.fn(() => json(susuJohn3))
    const client = new OpenBibleClient({ fetch: fetch as unknown as typeof globalThis.fetch })
    const chapter = await client.getChapter(OPEN_BIBLE_VERSIONS[0]!, 43, 3)
    expect(String((fetch.mock.calls[0] as unknown[])[0])).toBe('https://bible.helloao.org/api/sus_pbt/JHN/3.json')
    expect(chapter).toEqual({
      reference: 'Yaya 3',
      book: 'Yaya',
      chapter: 3,
      verses: [
        { verse: 1, text: 'Yuwifi kuntigi Nikodemu.' },
        { verse: 2, text: 'A naxa siga Isa xɔn ma.' },
      ],
      translation: 'SUS',
      source: 'bible.helloao.org',
    })
  })

  it('sends no LitaBible identity header to the third-party host', async () => {
    const fetch = vi.fn((_url: string, init?: RequestInit) => {
      const headers = new Headers(init?.headers)
      expect(headers.get('X-Litabible-Installation-Id')).toBeNull()
      return json(susuJohn3)
    })
    await new OpenBibleClient({ fetch: fetch as unknown as typeof globalThis.fetch }).getChapter(OPEN_BIBLE_VERSIONS[0]!, 43, 3)
    expect(fetch).toHaveBeenCalledOnce()
  })
})

describe('BibleClient with open versions', () => {
  const site = {
    versions: [{ id: 'LSG', name: 'Louis Segond', language: 'fr', ntOnly: false }],
    languageNames: { fr: 'Français' },
    languageOrder: ['fr'],
  }

  it('appends the open versions and their language to the catalogue', async () => {
    const api = new ApiClient({ fetch: (() => json(site)) as unknown as typeof globalThis.fetch })
    const catalog = await new BibleClient(api).getVersions()
    expect(catalog.versions.map((v) => v.id)).toEqual(['LSG', 'SUS', 'YRE'])
    expect(catalog.languageOrder).toEqual(['fr', 'sus', 'yre'])
    expect(catalog.languageNames.sus).toContain('Soussou')
    expect(catalog.versions[1]).not.toHaveProperty('openBibleId')
    expect(catalog.versions[1]!.attribution).toContain('eBible.org')
  })

  it('routes open versions to the open client and never searches them on the website', async () => {
    const siteFetch = vi.fn(() => json({}))
    const openFetch = vi.fn(() => json(susuJohn3))
    const bible = new BibleClient(
      new ApiClient({ fetch: siteFetch as unknown as typeof globalThis.fetch }),
      new OpenBibleClient({ fetch: openFetch as unknown as typeof globalThis.fetch }),
    )
    const chapter = await bible.getChapter({ versionId: 'SUS', bookId: 43, chapter: 3 })
    expect(chapter.verses).toHaveLength(2)
    const search = await bible.search({ query: 'Isa', versionId: 'SUS' })
    expect(search).toMatchObject({ results: [], error: SEARCH_UNSUPPORTED })
    expect(siteFetch).not.toHaveBeenCalled()
  })

  it('answers "New Testament only" for an Old Testament book of an NT-only open version', async () => {
    const openFetch = vi.fn(() => json(susuJohn3))
    const bible = new BibleClient(new ApiClient(), new OpenBibleClient({ fetch: openFetch as unknown as typeof globalThis.fetch }))
    await expect(bible.getChapter({ versionId: 'YRE', bookId: 1, chapter: 1 })).rejects.toMatchObject({ reason: 'nt_only' })
    expect(openFetch).not.toHaveBeenCalled()
  })
})
