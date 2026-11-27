import { useCallback, useEffect, useRef } from 'react'
import { Alert, AppState, Linking } from 'react-native'
import { router } from 'expo-router'
import * as Notifications from 'expo-notifications'
import { useFetchChapter } from '@litabible/hooks'
import { useT } from '@litabible/ui'
import { usePreferences } from '@/store/preferences'
import {
  cancelVerseOfDay,
  configureNotifications,
  formatTime,
  hasNotificationPermission,
  isVotdData,
  requestNotificationPermission,
  scheduleVerseOfDay,
} from './notifications'

/**
 * Keeps the verse-of-the-day notifications in sync with the settings, the
 * Bible version and the UI language; re-schedules when the app returns to the
 * foreground. Mounted once, at the root, inside the providers.
 */
export function useVerseOfDayScheduler() {
  const { locale } = useT()
  const { enabled, hour, minute } = usePreferences((s) => s.verseOfDay)
  const versionId = usePreferences((s) => s.versionId)
  const fetchChapter = useFetchChapter()
  const running = useRef<Promise<void> | null>(null)

  const sync = useCallback(async () => {
    await running.current // never run two schedulings at once
    const task = (async () => {
      const channelId = await configureNotifications(locale)
      if (!enabled || !(await hasNotificationPermission())) {
        await cancelVerseOfDay()
        return
      }
      await scheduleVerseOfDay({ channelId, versionId, locale, hour, minute, fetchChapter })
    })().catch((error: unknown) => {
      // Scheduling must never break the app, but a failure must be visible while developing.
      if (__DEV__) console.warn('[verse-of-day] scheduling failed', error)
    })
    running.current = task
    await task
  }, [enabled, hour, minute, versionId, locale, fetchChapter])

  useEffect(() => {
    void sync()
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void sync()
    })
    return () => sub.remove()
  }, [sync])

  useOpenVerseFromNotification()
}

/** Tapping a verse-of-the-day notification opens the reader on that verse. */
function useOpenVerseFromNotification() {
  const response = Notifications.useLastNotificationResponse()
  const openChapter = usePreferences((s) => s.openChapter)
  useEffect(() => {
    const data = response?.notification.request.content.data
    if (!response || !isVotdData(data)) return
    openChapter({ bookId: data.bookId, chapter: data.chapter }, data.verse)
    router.navigate('/')
    Notifications.clearLastNotificationResponse()
  }, [response, openChapter])
}

/** Turns the notification on: asks the permission at that moment only. */
export function useEnableVerseOfDay() {
  const { t, locale } = useT()
  const setVerseOfDay = usePreferences((s) => s.setVerseOfDay)
  const setPrompted = usePreferences((s) => s.setVerseOfDayPrompted)

  return useCallback(async (): Promise<boolean> => {
    setPrompted()
    const permission = await requestNotificationPermission().catch(() => 'denied' as const)
    if (permission !== 'granted') {
      setVerseOfDay({ enabled: false })
      Alert.alert(t('votd.title'), t('votd.denied'), [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('votd.open_settings'), onPress: () => void Linking.openSettings() },
      ])
      return false
    }
    setVerseOfDay({ enabled: true })
    const { hour, minute } = usePreferences.getState().verseOfDay
    Alert.alert(t('votd.title'), t('votd.enabled_toast', { time: formatTime(hour, minute, locale) }))
    return true
  }, [t, locale, setVerseOfDay, setPrompted])
}
