import { useMutation, useQuery } from '@tanstack/react-query'
import type { ContactInput } from '@litabible/core'
import { litabibleKeys } from './queryKeys'
import { useContactClient, useMediaClient } from './internal/useClients'
import { useHost } from './internal/useHost'

/** Latest videos of the LitaBible YouTube channel (`/api/youtube`). */
export function useVideos() {
  const media = useMediaClient()
  const host = useHost()
  return useQuery({
    queryKey: litabibleKeys.videos(host),
    queryFn: ({ signal }) => media.getVideos({ signal }),
    staleTime: 30 * 60 * 1000,
  })
}

/** Contact form submission (`POST /api/contact`). */
export function useSendContact() {
  const contact = useContactClient()
  return useMutation({
    mutationFn: (input: ContactInput) => contact.send(input),
  })
}
