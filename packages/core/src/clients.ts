import { ApiClient, ApiError, getApiErrorCode } from './client'
import { isValidChapter } from './bible/canon'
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

/** Bible text, search and audio — `/api/bible/*`. */
export class BibleClient {
  constructor(private readonly client: ApiClient) {}

  getVersions({ signal }: Signal = {}): Promise<VersionsCatalog> {
    return this.client.get('/api/bible/versions', VersionsCatalogSchema, { signal })
  }

  async getChapter({ versionId, bookId, chapter }: ChapterRequest, { signal }: Signal = {}): Promise<Chapter> {
    if (!isValidChapter({ bookId, chapter })) {
      throw new RangeError(`Invalid chapter: book ${bookId}, chapter ${chapter}`)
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
