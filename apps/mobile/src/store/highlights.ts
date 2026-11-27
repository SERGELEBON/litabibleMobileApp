import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { verseKey } from '@litabible/core'

/**
 * Verse highlights, stored on the device (the website keeps them in
 * localStorage under `litabible:highlights:v1`). Keys are version-scoped USFM
 * ids — `LSG:JHN.3.16` — so the same verse can be coloured differently in two
 * translations, exactly like the site's `bible:<version>:<book>:<ch>:<v>` keys.
 */
interface HighlightsState {
  colors: Record<string, string>
  setColor: (keys: readonly string[], color: string) => void
  remove: (keys: readonly string[]) => void
  clearAll: () => void
}

export const useHighlights = create<HighlightsState>()(
  persist(
    (set) => ({
      colors: {},
      setColor: (keys, color) =>
        set((s) => {
          const next = { ...s.colors }
          for (const k of keys) next[k] = color
          return { colors: next }
        }),
      remove: (keys) =>
        set((s) => {
          const next = { ...s.colors }
          for (const k of keys) delete next[k]
          return { colors: next }
        }),
      clearAll: () => set({ colors: {} }),
    }),
    {
      name: 'litabible:highlights:v1',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)

/** Verse number → colour for one chapter of one version. */
export function selectChapterHighlights(
  colors: Record<string, string>,
  versionId: string,
  bookId: number,
  chapter: number,
  verseNumbers: readonly number[],
): Record<number, string> {
  const out: Record<number, string> = {}
  for (const v of verseNumbers) {
    const c = colors[verseKey(versionId, bookId, chapter, v)]
    if (c) out[v] = c
  }
  return out
}
