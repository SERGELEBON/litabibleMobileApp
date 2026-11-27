/**
 * Query-key factory. Every key starts with the API host so switching backend
 * (staging / production) never serves cached data from the other one —
 * the same idea as YouVersion's `useQueryKeyBase`.
 */
export const litabibleKeys = {
  all: (host: string) => ['litabible', host] as const,
  versions: (host: string) => [...litabibleKeys.all(host), 'versions'] as const,
  chapter: (host: string, versionId: string, bookId: number, chapter: number) =>
    [...litabibleKeys.all(host), 'chapter', versionId, bookId, chapter] as const,
  search: (host: string, versionId: string, query: string) =>
    [...litabibleKeys.all(host), 'search', versionId, query] as const,
  audioVersions: (host: string) => [...litabibleKeys.all(host), 'audio-versions'] as const,
  audio: (host: string, audioId: string, bookId: number, chapter: number) =>
    [...litabibleKeys.all(host), 'audio', audioId, bookId, chapter] as const,
  videos: (host: string) => [...litabibleKeys.all(host), 'videos'] as const,
  films: (locale: string, languageId?: number) => ['arclight', 'films', locale, languageId ?? 'ui'] as const,
  film: (id: string, locale: string) => ['arclight', 'film', id, locale] as const,
  episodes: (id: string, locale: string, languageId?: number) => ['arclight', 'episodes', id, locale, languageId ?? 'ui'] as const,
  stream: (id: string, locale: string, languageId?: number) => ['arclight', 'stream', id, locale, languageId ?? 'ui'] as const,
}
