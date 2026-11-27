import { z } from 'zod'
import { ApiClient, type ApiConfig } from './client'
import type { Locale } from './locale'

/*
 * Bible films — Jesus Film Project "Arclight" API (https://api.arclight.org/v2).
 *
 * Free and usable without a key (an `apiKey` can be passed once one has been
 * issued for litabible). ~1 200 media components: the JESUS film, "La Vie de
 * Jésus (Évangile de Jean)", "Le livre des Actes", LUMO series, "Comment lire
 * la Bible"… with direct HLS / MP4 streams, subtitles and artwork.
 * Content © Jesus Film Project® — attribution is shown in the app.
 */

export const ARCLIGHT_HOST = 'api.arclight.org'

/** Arclight language ids of the app's UI languages (audio language of the films). */
export const ARCLIGHT_LANGUAGE_IDS: Record<Locale, number> = {
  en: 529, // English
  fr: 496, // Français
  es: 21028, // Español (Latinoamérica)
}

const BibleCitationSchema = z.object({
  osisBibleBook: z.string(),
  chapterStart: z.number().int().nullable().optional(),
  verseStart: z.number().int().nullable().optional(),
  chapterEnd: z.number().int().nullable().optional(),
  verseEnd: z.number().int().nullable().optional(),
})
export type BibleCitation = z.infer<typeof BibleCitationSchema>

export const FilmSchema = z.object({
  mediaComponentId: z.string().min(1),
  title: z.string(),
  shortDescription: z.string().optional().default(''),
  longDescription: z.string().optional().default(''),
  subType: z.string(),
  contentType: z.string().optional(),
  containsCount: z.number().int().optional().default(0),
  lengthInMilliseconds: z.number().optional().default(0),
  imageUrls: z
    .object({
      thumbnail: z.string().optional(),
      videoStill: z.string().optional(),
      mobileCinematicHigh: z.string().optional(),
      mobileCinematicLow: z.string().optional(),
    })
    .partial()
    .default({}),
  bibleCitations: z.array(BibleCitationSchema).optional().default([]),
})
export type Film = z.infer<typeof FilmSchema>

const FilmPageSchema = z.object({
  total: z.number().int().optional(),
  _embedded: z.object({ mediaComponents: z.array(FilmSchema) }),
})

const FilmLinksSchema = z.object({
  linkedMediaComponentIds: z.object({ contains: z.array(z.string()).optional() }).partial().default({}),
})

const StreamSchema = z.object({
  lengthInMilliseconds: z.number().optional().default(0),
  streamingUrls: z
    .object({
      hls: z.array(z.object({ url: z.string() })).optional(),
      http: z.array(z.object({ url: z.string(), videoBitrate: z.number().optional() })).optional(),
    })
    .partial()
    .default({}),
  subtitleUrls: z
    .object({
      vtt: z.array(z.object({ languageId: z.number(), languageTag: z.string().optional(), url: z.string() })).optional(),
    })
    .partial()
    .optional(),
})

export interface FilmStream {
  /** Adaptive HLS stream (preferred). */
  hls?: string
  /** Progressive MP4 fallback (smallest bitrate, mobile-data friendly). */
  mp4?: string
  durationMs: number
  subtitles: { languageTag?: string; url: string }[]
}

type Signal = { signal?: AbortSignal }
/** Audio language of the films: defaults to the UI language (`ARCLIGHT_LANGUAGE_IDS[locale]`). */
type FilmOptions = Signal & { languageId?: number }

export interface FilmsClientConfig extends Omit<ApiConfig, 'apiHost'> {
  /** Optional Arclight API key (not required today). */
  apiKey?: string
}

/**
 * Scripture-centred titles shown first (when available in the language):
 * JESUS, the Gospel of John film, the four LUMO Gospels, Acts, the children's
 * film and the BibleProject collection. Everything else keeps the API order.
 */
export const FEATURED_FILM_IDS: readonly string[] = [
  '1_jf-0-0', // JESUS
  '2_GOJ-0-0', // Life of Jesus (Gospel of John)
  'GOMattCollection', // LUMO — Matthew
  'GOMarkCollection', // LUMO — Mark
  'GOLukeCollection', // LUMO — Luke
  'GOJohnCollection', // LUMO — John
  '6_Acts', // LUMO — Acts
  '2_Acts-0-0', // Book of Acts
  '1_cl-0-0', // The Story of Jesus for Children
  'BibleProject', // The BibleProject Collection
  '11_ReadBible', // How to Read the Bible
  '11_Sermon', // Sermon on the Mount
  '1_wjv-0-0', // Walking with Jesus (Africa)
]

export function sortFeaturedFirst(films: readonly Film[]): Film[] {
  const rank = (f: Film) => {
    const i = FEATURED_FILM_IDS.indexOf(f.mediaComponentId)
    return i === -1 ? FEATURED_FILM_IDS.length : i
  }
  return films
    .map((film, index) => ({ film, index }))
    .sort((a, b) => rank(a.film) - rank(b.film) || a.index - b.index)
    .map((x) => x.film)
}

/** Media types shown in the app: films, series and collections (no isolated clips). */
const LISTED_SUBTYPES = 'featureFilm,series,collection'
/**
 * For a local language: films and series only. In small languages the
 * "collection" type mostly returns internal Jesus Film playlists
 * ("JF Language Stack Collection", "Classique"…) that are not content.
 */
const LOCAL_SUBTYPES = 'featureFilm,series'

export class FilmsClient {
  private readonly client: ApiClient
  private readonly apiKey?: string

  constructor({ apiKey, ...config }: FilmsClientConfig = {}) {
    this.client = new ApiClient({ ...config, apiHost: ARCLIGHT_HOST })
    this.apiKey = apiKey
  }

  private params(locale: Locale, extra: Record<string, string | number | boolean> = {}) {
    return {
      metadataLanguageTags: locale === 'en' ? 'en' : `${locale},en`,
      ...(this.apiKey ? { apiKey: this.apiKey } : {}),
      ...extra,
    }
  }

  /** Films / series available with an audio track in the UI language (or `languageId`). */
  async listFilms(locale: Locale, { signal, languageId }: FilmOptions = {}): Promise<Film[]> {
    const page = await this.client.get('/v2/media-components', FilmPageSchema, {
      params: this.params(locale, {
        subTypes: languageId ? LOCAL_SUBTYPES : LISTED_SUBTYPES,
        languageIds: languageId ?? ARCLIGHT_LANGUAGE_IDS[locale],
        isDeprecated: false,
        limit: 100,
      }),
      signal,
    })
    return sortFeaturedFirst(page._embedded.mediaComponents)
  }

  getFilm(id: string, locale: Locale, { signal }: Signal = {}): Promise<Film> {
    return this.client.get(`/v2/media-components/${encodeURIComponent(id)}`, FilmSchema, {
      params: this.params(locale),
      signal,
    })
  }

  /** Episodes / chapters of a series or feature film, in order. Empty for single videos. */
  async getEpisodes(id: string, locale: Locale, { signal, languageId }: FilmOptions = {}): Promise<Film[]> {
    const links = await this.client.get(`/v2/media-component-links/${encodeURIComponent(id)}`, FilmLinksSchema, {
      params: this.apiKey ? { apiKey: this.apiKey } : {},
      signal,
    })
    const ids = links.linkedMediaComponentIds.contains ?? []
    if (ids.length === 0) return []
    const films: Film[] = []
    for (let i = 0; i < ids.length; i += 50) {
      const batch = ids.slice(i, i + 50)
      const page = await this.client.get('/v2/media-components', FilmPageSchema, {
        params: this.params(locale, { ids: batch.join(','), languageIds: languageId ?? ARCLIGHT_LANGUAGE_IDS[locale], limit: 50 }),
        signal,
      })
      films.push(...page._embedded.mediaComponents)
    }
    // Keep the series order and drop episodes not available in this language.
    const byId = new Map(films.map((f) => [f.mediaComponentId, f]))
    return ids.map((id) => byId.get(id)).filter((f): f is Film => f !== undefined)
  }

  async getStream(id: string, locale: Locale, { signal, languageId }: FilmOptions = {}): Promise<FilmStream> {
    const data = await this.client.get(
      `/v2/media-components/${encodeURIComponent(id)}/languages/${languageId ?? ARCLIGHT_LANGUAGE_IDS[locale]}`,
      StreamSchema,
      { params: { platform: 'android', ...(this.apiKey ? { apiKey: this.apiKey } : {}) }, signal },
    )
    const http = [...(data.streamingUrls.http ?? [])].sort((a, b) => (a.videoBitrate ?? 0) - (b.videoBitrate ?? 0))
    return {
      hls: data.streamingUrls.hls?.[0]?.url,
      mp4: http.find((h) => (h.videoBitrate ?? 0) > 0)?.url ?? http[0]?.url,
      durationMs: data.lengthInMilliseconds,
      subtitles: (data.subtitleUrls?.vtt ?? []).map((s) => ({ languageTag: s.languageTag, url: s.url })),
    }
  }
}

/** Best artwork for a list / header. */
export function filmImage(film: Film, size: 'wide' | 'still' | 'thumb' = 'wide'): string | undefined {
  const img = film.imageUrls
  if (size === 'thumb') return img.thumbnail ?? img.mobileCinematicLow ?? img.videoStill
  if (size === 'still') return img.videoStill ?? img.mobileCinematicHigh ?? img.thumbnail
  return img.mobileCinematicHigh ?? img.videoStill ?? img.thumbnail
}

/** "1 h 07" / "12 min". */
export function formatDuration(ms: number): string {
  const minutes = Math.round(ms / 60_000)
  if (minutes < 1) return ''
  if (minutes < 60) return `${minutes} min`
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`
}
