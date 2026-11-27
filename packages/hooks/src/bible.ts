import { useCallback } from 'react'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  MIN_SEARCH_LENGTH,
  getAdjacentChapter,
  type ChapterRef,
  type ChapterRequest,
} from '@litabible/core'
import { litabibleKeys } from './queryKeys'
import { useBibleClient } from './internal/useClients'
import { useHost } from './internal/useHost'
import { useDebouncedValue } from './useDebouncedValue'

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

/** Catalogue of text versions grouped by language (`/api/bible/versions`). */
export function useVersions() {
  const bible = useBibleClient()
  const host = useHost()
  return useQuery({
    queryKey: litabibleKeys.versions(host),
    queryFn: ({ signal }) => bible.getVersions({ signal }),
    staleTime: DAY,
  })
}

/**
 * One chapter of one version. Bible text never changes, so it is cached
 * forever and persisted for offline reading. The previous chapter stays on
 * screen while the next one loads (no blank flash when swiping chapters).
 */
export function useChapter(request: ChapterRequest | null) {
  const bible = useBibleClient()
  const host = useHost()
  return useQuery({
    queryKey: request
      ? litabibleKeys.chapter(host, request.versionId, request.bookId, request.chapter)
      : litabibleKeys.chapter(host, '', 0, 0),
    queryFn: ({ signal }) => bible.getChapter(request!, { signal }),
    enabled: request !== null,
    staleTime: Infinity,
    placeholderData: keepPreviousData,
  })
}

/**
 * Imperative chapter fetch through the query cache (used outside React
 * rendering, e.g. to build the verse-of-the-day notifications): served from
 * the persisted cache when the chapter was already read, fetched otherwise.
 */
export function useFetchChapter() {
  const queryClient = useQueryClient()
  const bible = useBibleClient()
  const host = useHost()
  return useCallback(
    (request: ChapterRequest) =>
      queryClient.fetchQuery({
        queryKey: litabibleKeys.chapter(host, request.versionId, request.bookId, request.chapter),
        queryFn: ({ signal }) => bible.getChapter(request, { signal }),
        staleTime: Infinity,
      }),
    [queryClient, bible, host],
  )
}

/** Prefetch neighbouring chapters so "next" is instant. */
export function usePrefetchAdjacentChapters() {
  const queryClient = useQueryClient()
  const bible = useBibleClient()
  const host = useHost()
  return useCallback(
    (versionId: string, ref: ChapterRef) => {
      for (const dir of ['next', 'previous'] as const) {
        const adj = getAdjacentChapter(ref, dir)
        if (!adj) continue
        void queryClient.prefetchQuery({
          queryKey: litabibleKeys.chapter(host, versionId, adj.bookId, adj.chapter),
          queryFn: ({ signal }) => bible.getChapter({ versionId, ...adj }, { signal }),
          staleTime: Infinity,
        })
      }
    },
    [queryClient, bible, host],
  )
}

/** Debounced full-text search (`/api/bible/search`). */
export function useBibleSearch(query: string, versionId: string, { limit = 30 }: { limit?: number } = {}) {
  const bible = useBibleClient()
  const host = useHost()
  const debounced = useDebouncedValue(query.trim(), 400)
  const enabled = debounced.length >= MIN_SEARCH_LENGTH
  const result = useQuery({
    queryKey: litabibleKeys.search(host, versionId, debounced),
    queryFn: ({ signal }) => bible.search({ query: debounced, versionId, limit }, { signal }),
    enabled,
    staleTime: HOUR,
  })
  return { ...result, debouncedQuery: debounced, isDebouncing: debounced !== query.trim() }
}

export function useAudioVersions() {
  const bible = useBibleClient()
  const host = useHost()
  return useQuery({
    queryKey: litabibleKeys.audioVersions(host),
    queryFn: ({ signal }) => bible.getAudioVersions({ signal }),
    staleTime: DAY,
  })
}

/**
 * MP3 URL of one chapter. Signed URLs expire after ~1 h on the server side,
 * so the cache lifetime stays well below that.
 */
export function useChapterAudio(
  params: { audioId: string; bookId: number; chapter: number } | null,
  { enabled = true }: { enabled?: boolean } = {},
) {
  const bible = useBibleClient()
  const host = useHost()
  return useQuery({
    queryKey: params
      ? litabibleKeys.audio(host, params.audioId, params.bookId, params.chapter)
      : litabibleKeys.audio(host, '', 0, 0),
    queryFn: ({ signal }) => bible.getChapterAudio(params!, { signal }),
    enabled: enabled && params !== null,
    staleTime: 15 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    meta: { persist: false },
  })
}
