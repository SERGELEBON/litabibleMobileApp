import { QueryClient, type DefaultOptions } from '@tanstack/react-query'
import { getHttpStatus, isContentUnavailable } from '@litabible/core'

const DAY = 24 * 60 * 60 * 1000

/** Never retry expected states (NT-only, unavailable, 4xx); retry transient failures twice. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (isContentUnavailable(error)) return false
  const status = getHttpStatus(error)
  if (status !== undefined && status >= 400 && status < 500) return false
  return failureCount < 2
}

export const queryClientDefaultOptions: DefaultOptions = {
  queries: {
    retry: shouldRetry,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
    // Mobile: focus/online are driven by AppState/NetInfo managers set up by the app.
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
    // Keep data long enough for the offline persister to restore it.
    gcTime: 7 * DAY,
  },
  mutations: { retry: false },
}

export function createLitabibleQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: queryClientDefaultOptions })
}
