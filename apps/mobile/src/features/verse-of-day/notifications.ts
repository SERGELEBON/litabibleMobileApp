import { Platform } from 'react-native'
import * as Notifications from 'expo-notifications'
import { bookName, toISODate, verseOfTheDay, type Chapter, type ChapterRequest, type Locale } from '@litabible/core'
import { translate } from '@litabible/ui'

/*
 * "Verse of the day" as a local notification (no server, no push token):
 * the next DAYS_AHEAD days are scheduled with the verse text already in the
 * reader's Bible version, and re-scheduled each time the app comes back to
 * the foreground — so the text follows the chosen version and language.
 */

export const VOTD_CHANNEL_ID = 'verse-of-day'
const ID_PREFIX = 'votd-'
const DAYS_AHEAD = 7
const MAX_BODY = 240

export interface VotdNotificationData extends Record<string, unknown> {
  type: 'votd'
  bookId: number
  chapter: number
  verse: number
}

export function isVotdData(data: unknown): data is VotdNotificationData {
  const d = data as Partial<VotdNotificationData> | null | undefined
  return d?.type === 'votd' && typeof d.bookId === 'number' && typeof d.chapter === 'number' && typeof d.verse === 'number'
}

let configured = false

/**
 * Foreground presentation + Android channel. Idempotent. Resolves to the
 * channel to use, or `undefined` (default channel) when it cannot be created
 * — e.g. Expo Go's scoped channel manager rejects it: the verse is still sent.
 */
export async function configureNotifications(locale: Locale): Promise<string | undefined> {
  if (!configured) {
    configured = true
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    })
  }
  if (Platform.OS !== 'android') return undefined
  try {
    // Re-applied so the channel name follows the UI language.
    await Notifications.setNotificationChannelAsync(VOTD_CHANNEL_ID, {
      name: translate(locale, 'votd.title'),
      // Re-exported through `export *` from a .d.ts enum, which import/namespace cannot follow (tsc checks it).
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.DEFAULT,
      lightColor: '#1a4fa0',
    })
    return VOTD_CHANNEL_ID
  } catch (error) {
    if (__DEV__) console.warn('[verse-of-day] channel unavailable, using the default one', error)
    return undefined
  }
}

export type PermissionResult = 'granted' | 'denied'

/** Asks only when the user turns the feature on (never at app launch). */
export async function requestNotificationPermission(): Promise<PermissionResult> {
  const current = await Notifications.getPermissionsAsync()
  if (current.granted) return 'granted'
  if (!current.canAskAgain) return 'denied'
  const asked = await Notifications.requestPermissionsAsync()
  return asked.granted ? 'granted' : 'denied'
}

export async function hasNotificationPermission(): Promise<boolean> {
  return (await Notifications.getPermissionsAsync()).granted
}

export async function cancelVerseOfDay(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync()
  await Promise.all(
    scheduled
      .filter((n) => n.identifier.startsWith(ID_PREFIX))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  )
}

interface ScheduleOptions {
  /** Android channel from `configureNotifications` (undefined: default channel). */
  channelId?: string
  versionId: string
  locale: Locale
  hour: number
  minute: number
  fetchChapter: (request: ChapterRequest) => Promise<Chapter>
  now?: Date
}

/** Replaces the scheduled verse-of-the-day notifications for the next days. */
export async function scheduleVerseOfDay({ channelId, versionId, locale, hour, minute, fetchChapter, now = new Date() }: ScheduleOptions) {
  await cancelVerseOfDay()
  for (let i = 0; i <= DAYS_AHEAD; i++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, hour, minute, 0, 0)
    if (at.getTime() <= now.getTime() + 60_000) continue
    const iso = toISODate(at)
    const ref = verseOfTheDay(iso)
    const reference = `${bookName(ref.bookId, locale)} ${ref.chapter}:${ref.verse}`
    const text = await fetchChapter({ versionId, bookId: ref.bookId, chapter: ref.chapter })
      .then((c) => c.verses.find((v) => v.verse === ref.verse)?.text.trim())
      .catch(() => undefined)
    const data: VotdNotificationData = { type: 'votd', ...ref }
    await Notifications.scheduleNotificationAsync({
      identifier: `${ID_PREFIX}${iso}`,
      content: {
        title: translate(locale, 'votd.notif_title', { ref: reference }),
        body: text ? `${truncate(text, MAX_BODY)} (${versionId})` : translate(locale, 'votd.notif_fallback'),
        data,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, ...(channelId ? { channelId } : {}) },
    })
  }
}

function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`
}

export function formatTime(hour: number, minute: number, locale: Locale): string {
  try {
    return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(new Date(2000, 0, 1, hour, minute))
  } catch {
    return `${hour}:${String(minute).padStart(2, '0')}`
  }
}
