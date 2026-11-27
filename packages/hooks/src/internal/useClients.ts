import { useMemo } from 'react'
import { ApiClient, BibleClient, ContactClient, FilmsClient, MediaClient, OpenBibleClient } from '@litabible/core'
import { useLitabibleContext } from '../context/LitabibleContext'

/** Memoized ApiClient built from the provider configuration (like YouVersion's useApiClient). */
export function useApiClient(): ApiClient {
  const { apiHost, timeout, installationId, additionalHeaders } = useLitabibleContext()
  return useMemo(
    () => new ApiClient({ apiHost, timeout, installationId, additionalHeaders }),
    [apiHost, timeout, installationId, additionalHeaders],
  )
}

export function useBibleClient(): BibleClient {
  const { clients, timeout } = useLitabibleContext()
  const override = clients?.bible
  const api = useApiClient()
  // Open local-language Bibles: separate host, no LitaBible identity headers.
  return useMemo(() => override ?? new BibleClient(api, new OpenBibleClient({ timeout })), [override, api, timeout])
}

export function useMediaClient(): MediaClient {
  const override = useLitabibleContext().clients?.media
  const api = useApiClient()
  return useMemo(() => override ?? new MediaClient(api), [override, api])
}

export function useContactClient(): ContactClient {
  const override = useLitabibleContext().clients?.contact
  const api = useApiClient()
  return useMemo(() => override ?? new ContactClient(api), [override, api])
}

/** Jesus Film Project (Arclight) client — separate host, no LitaBible identity headers. */
export function useFilmsClient(): FilmsClient {
  const { clients, timeout, arclightApiKey } = useLitabibleContext()
  const override = clients?.films
  return useMemo(() => override ?? new FilmsClient({ timeout, apiKey: arclightApiKey }), [override, timeout, arclightApiKey])
}
