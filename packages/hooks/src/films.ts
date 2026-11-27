import { useQuery } from '@tanstack/react-query'
import { sortFeaturedFirst, type Locale } from '@litabible/core'
import { litabibleKeys } from './queryKeys'
import { useFilmsClient } from './internal/useClients'

const HOUR = 60 * 60 * 1000

/**
 * Bible films / series (Jesus Film Project) with an audio track in the UI
 * language, or in `languageId` (Arclight id of a local language: Mooré, Baoulé…).
 */
export function useFilms(locale: Locale, languageId?: number) {
  const films = useFilmsClient()
  return useQuery({
    queryKey: litabibleKeys.films(locale, languageId),
    queryFn: ({ signal }) => films.listFilms(locale, { signal, languageId }),
    // Ordering applied on read so cached lists follow the current featured order too.
    select: sortFeaturedFirst,
    staleTime: 12 * HOUR,
  })
}

export function useFilm(id: string | undefined, locale: Locale) {
  const films = useFilmsClient()
  return useQuery({
    queryKey: litabibleKeys.film(id ?? '', locale),
    queryFn: ({ signal }) => films.getFilm(id!, locale, { signal }),
    enabled: !!id,
    staleTime: 12 * HOUR,
  })
}

export function useFilmEpisodes(
  id: string | undefined,
  locale: Locale,
  { enabled = true, languageId }: { enabled?: boolean; languageId?: number } = {},
) {
  const films = useFilmsClient()
  return useQuery({
    queryKey: litabibleKeys.episodes(id ?? '', locale, languageId),
    queryFn: ({ signal }) => films.getEpisodes(id!, locale, { signal, languageId }),
    enabled: enabled && !!id,
    staleTime: 12 * HOUR,
  })
}

/** Stream URLs are fetched on demand and never persisted (they may be rotated). */
export function useFilmStream(id: string | undefined, locale: Locale, languageId?: number) {
  const films = useFilmsClient()
  return useQuery({
    queryKey: litabibleKeys.stream(id ?? '', locale, languageId),
    queryFn: ({ signal }) => films.getStream(id!, locale, { signal, languageId }),
    enabled: !!id,
    staleTime: HOUR,
    gcTime: 2 * HOUR,
    meta: { persist: false },
  })
}
