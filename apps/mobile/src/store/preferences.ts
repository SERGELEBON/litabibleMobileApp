import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { isValidChapter, todayISO, type ChapterRef, type Locale } from '@litabible/core'
import type { ColorSchemePreference } from '@litabible/ui'
import { DEFAULT_LOCALE, DEFAULT_POSITION, DEFAULT_VERSION_BY_LOCALE } from '@/lib/defaults'

export const FONT_SCALES = [0.85, 1, 1.15, 1.3, 1.5] as const

/** Daily "verse of the day" notification (opt-in, local time). */
export interface VerseOfDaySettings {
  enabled: boolean
  hour: number
  minute: number
}

interface PreferencesState {
  locale: Locale
  /** False until the reader picks a language (first-launch language screen). */
  languageChosen: boolean
  colorScheme: ColorSchemePreference
  versionId: string
  audioId: string | null
  fontScale: number
  position: ChapterRef
  /** Not persisted: verse to scroll to after a search / deep link. */
  focusVerse: number | null
  /** Not persisted: date shown on the Today tab (website `selectedDate`). */
  selectedDate: string
  verseOfDay: VerseOfDaySettings
  /** True once the in-app "verse every morning?" card was answered. */
  verseOfDayPrompted: boolean
  /** Not persisted: start the audio player when the reader next shows (Languages → Listen). */
  pendingListen: boolean
  setLocale: (locale: Locale) => void
  setColorScheme: (scheme: ColorSchemePreference) => void
  setVersion: (versionId: string) => void
  setAudio: (audioId: string) => void
  setFontScale: (scale: number) => void
  openChapter: (ref: ChapterRef, focusVerse?: number) => void
  clearFocus: () => void
  setSelectedDate: (iso: string) => void
  /** Bible language chosen in the Languages tab: version (+ recording), optionally start listening. */
  chooseBible: (versionId: string, options?: { audioId?: string; listen?: boolean }) => void
  consumePendingListen: () => void
  setVerseOfDay: (settings: Partial<VerseOfDaySettings>) => void
  setVerseOfDayPrompted: () => void
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => {
      const locale = DEFAULT_LOCALE
      return {
        locale,
        languageChosen: false,
        colorScheme: 'system',
        versionId: DEFAULT_VERSION_BY_LOCALE[locale],
        audioId: null,
        fontScale: 1,
        position: DEFAULT_POSITION,
        focusVerse: null,
        selectedDate: todayISO(),
        verseOfDay: { enabled: false, hour: 7, minute: 0 },
        verseOfDayPrompted: false,
        pendingListen: false,
        // Switching language also switches the Bible version when the reader
        // still uses the default one of the previous language.
        setLocale: (next) =>
          set((s) => ({
            locale: next,
            languageChosen: true,
            versionId: s.versionId === DEFAULT_VERSION_BY_LOCALE[s.locale] ? DEFAULT_VERSION_BY_LOCALE[next] : s.versionId,
          })),
        setColorScheme: (colorScheme) => set({ colorScheme }),
        setVersion: (versionId) => set({ versionId }),
        setAudio: (audioId) => set({ audioId }),
        setFontScale: (fontScale) => set({ fontScale }),
        openChapter: (ref, focusVerse) => {
          if (!isValidChapter(ref)) return
          const s = usePreferences.getState()
          const focus = focusVerse ?? null
          // No-op when nothing changes: avoids re-rendering every subscriber.
          if (s.position.bookId === ref.bookId && s.position.chapter === ref.chapter && s.focusVerse === focus) return
          set({ position: { bookId: ref.bookId, chapter: ref.chapter }, focusVerse: focus })
        },
        clearFocus: () => set({ focusVerse: null }),
        setSelectedDate: (selectedDate) => set({ selectedDate }),
        chooseBible: (versionId, { audioId, listen = false } = {}) =>
          set((s) => ({ versionId, audioId: audioId ?? s.audioId, pendingListen: listen })),
        consumePendingListen: () => set({ pendingListen: false }),
        setVerseOfDay: (settings) => set((s) => ({ verseOfDay: { ...s.verseOfDay, ...settings } })),
        setVerseOfDayPrompted: () => set({ verseOfDayPrompted: true }),
      }
    },
    {
      name: 'litabible:preferences:v1',
      version: 2,
      storage: createJSONStorage(() => AsyncStorage),
      // v1 picked the device language silently; v2 starts in English and asks.
      migrate: (persisted, version) => {
        const state = (persisted ?? {}) as Partial<PreferencesState>
        if (version < 2) {
          return { ...state, locale: DEFAULT_LOCALE, versionId: DEFAULT_VERSION_BY_LOCALE[DEFAULT_LOCALE], languageChosen: false }
        }
        return state
      },
      partialize: ({
        locale,
        languageChosen,
        colorScheme,
        versionId,
        audioId,
        fontScale,
        position,
        verseOfDay,
        verseOfDayPrompted,
      }) => ({
        locale,
        languageChosen,
        colorScheme,
        versionId,
        audioId,
        fontScale,
        position,
        verseOfDay,
        verseOfDayPrompted,
      }),
    },
  ),
)
