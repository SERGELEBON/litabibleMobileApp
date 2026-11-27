import { ApiClient, ApiError, getApiErrorCode } from './client'
import { getBook, isValidChapter } from './bible/canon'
import { OPEN_BIBLE_LANGUAGE_NAMES, OPEN_BIBLE_VERSIONS, OpenBibleClient, getOpenBibleVersion } from './bible/open-bible'
import {
  AudioCatalogSchema,
  AudioChapterSchema,
  ChapterSchema,
  ContactInputSchema,
  ContactResponseSchema,
  SearchResponseSchema,
  VersionsCatalogSchema,
  VideoFeedSchema,
  type AudioBible,
  type AudioChapter,
  type Chapter,
  type ContactInput,
  type ContactResponse,
  type SearchResponse,
  type VersionsCatalog,
  type VideoFeed,
} from './schemas'

type Signal = { signal?: AbortSignal }

export type ContentUnavailableReason = 'nt_only' | 'unavailable'

/**
 * The website answers 404 `{error:"nt_only"}` when an NT-only version is asked
 * for an OT book, and 502 `{error:"unavailable"}` when every upstream provider
 * failed. Both are expected states the UI renders, not crashes.
 */
export class ContentUnavailableError extends Error {
  override readonly name = 'ContentUnavailableError'
  constructor(readonly reason: ContentUnavailableReason) {
    super(reason === 'nt_only' ? 'This version only contains the New Testament.' : 'Content temporarily unavailable.')
  }
}

export function isContentUnavailable(error: unknown): error is ContentUnavailableError {
  return error instanceof ContentUnavailableError
}

function mapUnavailable(error: unknown): never {
  if (error instanceof ApiError && (error.status === 404 || error.status === 502)) {
    throw new ContentUnavailableError(getApiErrorCode(error) === 'nt_only' ? 'nt_only' : 'unavailable')
  }
  throw error
}

export interface ChapterRequest {
  versionId: string
  bookId: number
  chapter: number
}

export const MIN_SEARCH_LENGTH = 2
/** `SearchResponse.error` when the version cannot be searched (open local-language versions). */
export const SEARCH_UNSUPPORTED = 'search_unsupported'

/** Bible text, search and audio — `/api/bible/*`. */
export class BibleClient {
  constructor(
    private readonly client: ApiClient,
    /** Freely licensed local-language Bibles the website API does not carry yet. */
    private readonly openBible: OpenBibleClient = new OpenBibleClient(),
  ) {}

  /** Website catalogue + open local-language versions (appended to their language). */
  async getVersions({ signal }: Signal = {}): Promise<VersionsCatalog> {
    const catalog = await this.client.get('/api/bible/versions', VersionsCatalogSchema, { signal })
    const known = new Set(catalog.versions.map((v) => v.id))
    const extra = OPEN_BIBLE_VERSIONS.filter((v) => !known.has(v.id)).map(({ openBibleId: _id, ...version }) => version)
    const languageOrder = [...catalog.languageOrder]
    for (const v of extra) if (!languageOrder.includes(v.language)) languageOrder.push(v.language)
    return {
      versions: [...catalog.versions, ...extra],
      languageNames: { ...OPEN_BIBLE_LANGUAGE_NAMES, ...catalog.languageNames },
      languageOrder,
    }
  }

  async getChapter({ versionId, bookId, chapter }: ChapterRequest, { signal }: Signal = {}): Promise<Chapter> {
    if (!isValidChapter({ bookId, chapter })) {
      throw new RangeError(`Invalid chapter: book ${bookId}, chapter ${chapter}`)
    }
    const open = getOpenBibleVersion(versionId)
    if (open) {
      // Same answer as the website for a New Testament only version.
      if (open.ntOnly && getBook(bookId)?.testament === 'OT') throw new ContentUnavailableError('nt_only')
      return this.openBible.getChapter(open, bookId, chapter, { signal }).catch(mapUnavailable)
    }
    return this.client
      .get('/api/bible/chapter', ChapterSchema, {
        params: { version: versionId, book: bookId, chapter },
        signal,
      })
      .catch(mapUnavailable)
  }

  search(
    { query, versionId, limit = 30 }: { query: string; versionId: string; limit?: number },
    { signal }: Signal = {},
  ): Promise<SearchResponse> {
    const q = query.trim()
    if (q.length < MIN_SEARCH_LENGTH) {
      return Promise.resolve({ results: [], translation: versionId, query: q })
    }
    // The website search only covers its own versions: never answer in another language.
    if (getOpenBibleVersion(versionId)) {
      return Promise.resolve({ results: [], translation: versionId, query: q, error: SEARCH_UNSUPPORTED })
    }
    return this.client.get('/api/bible/search', SearchResponseSchema, {
      params: { q, version: versionId, limit: Math.min(Math.max(1, Math.floor(limit)), 100) },
      signal,
    })
  }

  async getAudioVersions({ signal }: Signal = {}): Promise<AudioBible[]> {
    const { audios } = await this.client.get('/api/bible/audio/versions', AudioCatalogSchema, { signal })
    return audios
  }

  getChapterAudio(
    { audioId, bookId, chapter }: { audioId: string; bookId: number; chapter: number },
    { signal }: Signal = {},
  ): Promise<AudioChapter> {
    return this.client
      .get('/api/bible/audio', AudioChapterSchema, {
        params: { audio: audioId, book: bookId, chapter },
        signal,
      })
      .catch(mapUnavailable)
  }
}

/** YouTube channel feed — `/api/youtube`. */
export class MediaClient {
  constructor(private readonly client: ApiClient) {}

  getVideos({ signal }: Signal = {}): Promise<VideoFeed> {
    return this.client.get('/api/youtube', VideoFeedSchema, { signal })
  }
}

/** Contact form — `POST /api/contact`. Input is validated locally with the server's rules. */
export class ContactClient {
  constructor(private readonly client: ApiClient) {}

  send(input: ContactInput, { signal }: Signal = {}): Promise<ContactResponse> {
    const body = ContactInputSchema.parse(input)
    return this.client.post('/api/contact', ContactResponseSchema, { body, signal })
  }
}

/** YouTube thumbnail URL for a video id (no API key needed). */
export function videoThumbnailUrl(videoId: string, quality: 'hq' | 'mq' = 'hq'): string {
  return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/${quality}default.jpg`
}

export function videoWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`
}
