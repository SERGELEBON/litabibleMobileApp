import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { ApiClient, ApiError, ApiResponseError, ApiTimeoutError, getHttpStatus } from './client'
import { BibleClient, ContactClient, ContentUnavailableError } from './clients'

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
}

describe('ApiClient', () => {
  it('builds URLs on the website host and encodes params', () => {
    const client = new ApiClient()
    expect(client.buildURL('/api/bible/search', { q: 'lumière du monde', version: 'LSG', skip: undefined })).toBe(
      'https://www.litabible.com/api/bible/search?q=lumi%C3%A8re%20du%20monde&version=LSG',
    )
  })

  it('sends identity headers that additionalHeaders cannot override', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ ok: true }))
    const client = new ApiClient({
      fetch: fetchMock,
      installationId: 'install-1',
      additionalHeaders: { 'X-Litabible-Sdk': 'spoofed', 'X-Trace': 't1' },
    })
    await client.get('/api/x', z.object({ ok: z.boolean() }))
    const init = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1]
    const headers = init.headers as Record<string, string>
    expect(headers['X-Litabible-Sdk']).toMatch(/^LitabibleMobileSDK=/)
    expect(headers['X-Litabible-Installation-Id']).toBe('install-1')
    expect(headers['X-Trace']).toBe('t1')
    expect(headers['Content-Type']).toBeUndefined()
  })

  it('throws ApiError with status and decoded body on non-2xx', async () => {
    const client = new ApiClient({ fetch: async () => jsonResponse({ error: 'nt_only' }, 404) })
    const error = await client.get('/api/x', z.unknown()).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(getHttpStatus(error)).toBe(404)
    expect((error as ApiError).body).toEqual({ error: 'nt_only' })
  })

  it('rejects payloads that do not match the schema', async () => {
    const client = new ApiClient({ fetch: async () => jsonResponse({ nope: 1 }) })
    await expect(client.get('/api/x', z.object({ ok: z.boolean() }))).rejects.toBeInstanceOf(ApiResponseError)
  })

  it('times out', async () => {
    const client = new ApiClient({
      timeout: 20,
      fetch: (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')))
        }),
    })
    await expect(client.get('/api/x', z.unknown())).rejects.toBeInstanceOf(ApiTimeoutError)
  })
})

describe('BibleClient', () => {
  it('requests a chapter with the numeric book id', async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({
        reference: 'John 3',
        book: 'John',
        chapter: 3,
        verses: [{ verse: 16, text: 'Car Dieu a tant aimé le monde…' }],
        translation: 'LSG',
        source: 'YouVersion',
      }),
    )
    const bible = new BibleClient(new ApiClient({ fetch: fetchMock }))
    const chapter = await bible.getChapter({ versionId: 'LSG', bookId: 43, chapter: 3 })
    expect(chapter.verses[0]?.verse).toBe(16)
    expect((fetchMock.mock.calls[0] as unknown as [string])[0]).toBe('https://www.litabible.com/api/bible/chapter?version=LSG&book=43&chapter=3')
  })

  it('maps nt_only / unavailable envelopes to ContentUnavailableError', async () => {
    const ntOnly = new BibleClient(new ApiClient({ fetch: async () => jsonResponse({ error: 'nt_only' }, 404) }))
    await expect(ntOnly.getChapter({ versionId: 'WOLNT', bookId: 1, chapter: 1 })).rejects.toMatchObject({
      reason: 'nt_only',
    })
    const down = new BibleClient(new ApiClient({ fetch: async () => jsonResponse({ error: 'unavailable' }, 502) }))
    await expect(down.getChapter({ versionId: 'KJV', bookId: 1, chapter: 1 })).rejects.toBeInstanceOf(
      ContentUnavailableError,
    )
  })

  it('refuses chapters outside the canon without a network call', async () => {
    const fetchMock = vi.fn()
    const bible = new BibleClient(new ApiClient({ fetch: fetchMock }))
    await expect(bible.getChapter({ versionId: 'LSG', bookId: 43, chapter: 22 })).rejects.toBeInstanceOf(RangeError)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('skips the network for queries shorter than 2 characters', async () => {
    const fetchMock = vi.fn()
    const bible = new BibleClient(new ApiClient({ fetch: fetchMock }))
    await expect(bible.search({ query: ' a ', versionId: 'LSG' })).resolves.toEqual({
      results: [],
      translation: 'LSG',
      query: 'a',
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('ContactClient', () => {
  it('validates input with the server rules before sending', () => {
    const contact = new ContactClient(new ApiClient({ fetch: vi.fn() }))
    expect(() => contact.send({ name: 'A', email: 'bad', subject: 'Hi', message: 'Hello' })).toThrow()
  })

  it('posts normalized JSON', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ success: true }))
    const contact = new ContactClient(new ApiClient({ fetch: fetchMock }))
    await contact.send({ name: ' Serge ', email: ' ME@Example.com ', subject: 'Question', message: 'Bonjour à tous' })
    const init = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1]
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body as string)).toEqual({
      name: 'Serge',
      email: 'me@example.com',
      subject: 'Question',
      message: 'Bonjour à tous',
    })
  })
})
