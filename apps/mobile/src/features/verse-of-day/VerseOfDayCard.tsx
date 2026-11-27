import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { bookName, verseOfTheDay } from '@litabible/core'
import { useChapter } from '@litabible/hooks'
import { AppText, Button, fonts, radius, spacing, useT } from '@litabible/ui'
import { usePreferences } from '@/store/preferences'
import { useEnableVerseOfDay } from './useVerseOfDay'

/**
 * Verse of the day for the date shown on the Today tab, in the reader's
 * version. Until answered once, it also offers the daily notification
 * (soft prompt: the system permission is asked only after "Turn on").
 */
export function VerseOfDayCard({ date }: { date: string }) {
  const { t, locale } = useT()
  const versionId = usePreferences((s) => s.versionId)
  const openChapter = usePreferences((s) => s.openChapter)
  const prompted = usePreferences((s) => s.verseOfDayPrompted)
  const enabled = usePreferences((s) => s.verseOfDay.enabled)
  const setPrompted = usePreferences((s) => s.setVerseOfDayPrompted)
  const enable = useEnableVerseOfDay()

  const ref = verseOfTheDay(date)
  const chapter = useChapter({ versionId, bookId: ref.bookId, chapter: ref.chapter })
  const text = chapter.data?.verses.find((v) => v.verse === ref.verse)?.text
  const reference = `${bookName(ref.bookId, locale)} ${ref.chapter}:${ref.verse}`

  return (
    <LinearGradient colors={['#2a63bd', '#1a4fa0', '#143d7a']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="sparkles" size={16} color="#f5c518" />
        <AppText variant="label" color="#f5c518" style={styles.flex}>
          {t('votd.title')}
        </AppText>
      </View>
      <AppText style={styles.verse} color="#ffffff" accessibilityRole="text">
        {text ? `« ${text.trim()} »` : chapter.isPending ? '…' : reference}
      </AppText>
      <AppText style={styles.ref} color="rgba(255,255,255,0.85)">
        {reference} · {versionId}
      </AppText>
      <Button
        variant="accent"
        compact
        icon="book-outline"
        label={t('votd.read')}
        onPress={() => {
          openChapter({ bookId: ref.bookId, chapter: ref.chapter }, ref.verse)
          router.navigate('/')
        }}
        style={styles.read}
      />

      {!prompted && !enabled ? (
        <View style={styles.prompt}>
          <View style={styles.promptText}>
            <Ionicons name="notifications" size={18} color="#ffffff" />
            <View style={styles.flex}>
              <AppText style={styles.promptTitle} color="#ffffff">
                {t('votd.prompt_title')}
              </AppText>
              <AppText variant="caption" color="rgba(255,255,255,0.85)">
                {t('votd.prompt_desc')}
              </AppText>
            </View>
          </View>
          <View style={styles.promptActions}>
            <Pressable
              accessibilityRole="button"
              onPress={setPrompted}
              hitSlop={8}
              style={({ pressed }) => [styles.notNow, { opacity: pressed ? 0.6 : 1 }]}
            >
              <AppText style={styles.notNowText} color="#ffffff">
                {t('votd.not_now')}
              </AppText>
            </Pressable>
            <Button variant="accent" compact icon="notifications-outline" label={t('votd.enable')} onPress={() => void enable()} />
          </View>
        </View>
      ) : null}
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  verse: { fontFamily: fonts.italic, fontSize: 18, lineHeight: 27 },
  ref: { fontFamily: fonts.semibold, fontSize: 13 },
  read: { alignSelf: 'flex-start', marginTop: spacing.xs },
  prompt: {
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.35)',
    gap: spacing.sm,
  },
  promptText: { flexDirection: 'row', gap: spacing.sm },
  promptTitle: { fontFamily: fonts.bold, fontSize: 15 },
  promptActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
  notNow: { justifyContent: 'center', paddingHorizontal: spacing.sm, minHeight: 40 },
  notNowText: { fontFamily: fonts.semibold, fontSize: 14 },
  flex: { flex: 1 },
})
