import { create } from 'zustand'

/** Passage handed from the reader to the share screen (in memory only). */
export interface ShareDraft {
  text: string
  reference: string
  versionId: string
  versionName: string
}

interface ShareDraftState {
  draft: ShareDraft | null
  setDraft: (draft: ShareDraft) => void
}

export const useShareDraft = create<ShareDraftState>()((set) => ({
  draft: null,
  setDraft: (draft) => set({ draft }),
}))
