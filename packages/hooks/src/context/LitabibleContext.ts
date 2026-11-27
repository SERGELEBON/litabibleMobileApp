import { createContext, useContext } from 'react'
import type { BibleClient, ContactClient, FilmsClient, MediaClient } from '@litabible/core'

export interface LitabibleClientsOverride {
  bible?: BibleClient
  media?: MediaClient
  contact?: ContactClient
  films?: FilmsClient
}

export interface LitabibleContextValue {
  apiHost?: string
  timeout?: number
  installationId?: string
  additionalHeaders?: Record<string, string>
  /** Optional Jesus Film Project (Arclight) API key — the API also works without one. */
  arclightApiKey?: string
  /** Replace any client (tests, storybook, alternative backend). */
  clients?: LitabibleClientsOverride
}

export const LitabibleContext = createContext<LitabibleContextValue | null>(null)

export function useLitabibleContext(): LitabibleContextValue {
  const ctx = useContext(LitabibleContext)
  if (!ctx) {
    throw new Error('LitaBible hooks must be used inside <LitabibleProvider>.')
  }
  return ctx
}
