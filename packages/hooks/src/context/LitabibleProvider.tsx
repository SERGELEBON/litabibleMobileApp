import { useMemo, useState, type ReactNode } from 'react'
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import {
  PersistQueryClientProvider,
  type PersistQueryClientOptions,
} from '@tanstack/react-query-persist-client'
import { LitabibleContext, type LitabibleContextValue } from './LitabibleContext'
import { createLitabibleQueryClient } from '../internal/queryClient'

export interface LitabibleProviderProps extends LitabibleContextValue {
  children: ReactNode
  /** Bring your own QueryClient; otherwise one is created with LitaBible defaults. */
  queryClient?: QueryClient
  /** Enable offline persistence of the query cache (e.g. AsyncStorage persister). */
  persistOptions?: Omit<PersistQueryClientOptions, 'queryClient'>
}

/**
 * Root provider — same role as YouVersion's `YouVersionProvider`:
 * holds API configuration, owns the TanStack QueryClient, and lets tests
 * override any client.
 */
export function LitabibleProvider({
  children,
  queryClient: externalClient,
  persistOptions,
  apiHost,
  timeout,
  installationId,
  additionalHeaders,
  arclightApiKey,
  clients,
}: LitabibleProviderProps) {
  const [internalClient] = useState(createLitabibleQueryClient)
  const queryClient = externalClient ?? internalClient

  const headersKey = JSON.stringify(additionalHeaders ?? {})
  const value = useMemo<LitabibleContextValue>(
    () => ({ apiHost, timeout, installationId, additionalHeaders, arclightApiKey, clients }),
    // additionalHeaders is compared by value to avoid re-creating clients on each render
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [apiHost, timeout, installationId, headersKey, arclightApiKey, clients],
  )

  const content = <LitabibleContext.Provider value={value}>{children}</LitabibleContext.Provider>

  if (persistOptions) {
    return (
      <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
        {content}
      </PersistQueryClientProvider>
    )
  }
  return <QueryClientProvider client={queryClient}>{content}</QueryClientProvider>
}
