import { describe, expect, it, vi } from 'vitest'
import { FilmsClient, filmImage, formatDuration, sortFeaturedFirst } from './films'
import { osisToBookId } from './bible/canon'

function json(body: unknown) {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } })
}

const film = (id: string, title: string) => ({
  mediaComponentId: id,
  title,
  subType: 'segment',
  imageUrls: { thumbnail: 't.jpg', mobileCinematicHigh: 'wide.jpg' },
})

describe('FilmsClient (Arclight)', () => {
  it('lists films for the UI language with French metadata and English fallback', async () => {
    const fetchMock = vi.fn(async () => json({ total: 1, _embedded: { mediaComponents: [film('1_jf-0-0', 'JESUS')] } }))
    const films = await new FilmsClient({ fetch: fetchMock }).listFilms('fr')
    expect(films[0]?.title).toBe('JESUS')
    const url = (fetchMock.mock.calls[0] as unknown as [string])[0]
    expect(url).toContain('https://api.arclight.org/v2/media-components?')
    expect(url).toContain('languageIds=496')
    expect(url).toContain('metadataLanguageTags=fr%2Cen')
  })

  it('returns episodes in series order and skips the ones missing in that language', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json({ linkedMediaComponentIds: { contains: ['a', 'b', 'c'] } }))
      .mockResolvedValueOnce(json({ _embedded: { mediaComponents: [film('c', 'C'), film('a', 'A')] } }))
    const episodes = await new FilmsClient({ fetch: fetchMock }).getEpisodes('series', 'en')
    expect(episodes.map((e) => e.mediaComponentId)).toEqual(['a', 'c'])
  })

  it('prefers HLS and picks the lightest MP4 fallback', async () => {
    const fetchMock = vi.fn(async () =>
      json({
        lengthInMilliseconds: 60_000,
        streamingUrls: {
          hls: [{ url: 'https://x/master.m3u8' }],
          http: [
            { url: 'https://x/720.mp4', videoBitrate: 2_458_000 },
            { url: 'https://x/270.mp4', videoBitrate: 212_000 },
          ],
        },
      }),
    )
    const stream = await new FilmsClient({ fetch: fetchMock }).getStream('1_jf-0-0', 'fr')
    expect(stream).toMatchObject({ hls: 'https://x/master.m3u8', mp4: 'https://x/270.mp4', durationMs: 60_000 })
    expect((fetchMock.mock.calls[0] as unknown as [string])[0]).toContain('/languages/496?platform=android')
  })

  it('helpers', () => {
    expect(filmImage(film('x', 'X') as never)).toBe('wide.jpg')
    expect(formatDuration(7_673_727)).toBe('2 h 08')
    expect(formatDuration(12 * 60_000)).toBe('12 min')
    expect(osisToBookId('John')).toBe(43)
    expect(osisToBookId('1Cor')).toBe(46)
  })
})

describe('sortFeaturedFirst', () => {
  it('puts the JESUS film and LUMO gospels first, keeps API order for the rest', () => {
    const list = ['x', 'GOMarkCollection', 'y', '1_jf-0-0'].map((id) => film(id, id)) as never
    expect(sortFeaturedFirst(list).map((f) => f.mediaComponentId)).toEqual(['1_jf-0-0', 'GOMarkCollection', 'x', 'y'])
  })
})
