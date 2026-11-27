import { useMemo } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { addDays, bookName, isContentUnavailable, todayISO } from '@litabible/core'
import { useChapter, useDailyReading, useVersions } from '@litabible/hooks'
import { AppText, Button, DayCard, ErrorState, LoadingState, MessageState, fonts, spacing, useT, useTheme } from '@litabible/ui'
import { usePreferences } from '@/store/preferences'
import { VerseOfDayCard } from '@/features/verse-of-day/VerseOfDayCard'

/**
 * "Lecture quotidienne" of the website: the reading-plan entry of the day,
 * followed here by the actual text of its chapters in the user's version.
 */
export default function TodayScreen() {
  const { t, locale } = useT()
  const date = usePreferences((s) => s.selectedDate)
  const setDate = usePreferences((s) => s.setSelectedDate)
  const openChapter = usePreferences((s) => s.openChapter)
  const day = useDailyReading(date, locale)
  const reading = day.reading
  const chapters = useMemo(
    () => (reading ? Array.from({ length: reading.chapterTo - reading.chapterFrom + 1 }, (_, i) => reading.chapterFrom + i) : []),
    [reading],
  )
  const isToday = date === todayISO()

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.dateNav}>
        <Button
          variant="dark"
          compact
          icon="chevron-back"
          label=""
          accessibilityLabel={t('today.prev')}
          onPress={() => setDate(addDays(date, -1))}
          style={styles.navArrow}
        />
        <Button
          variant={isToday ? 'outline' : 'primary'}
          compact
          label={t('today.today')}
          onPress={() => setDate(todayISO())}
          disabled={isToday}
          style={styles.flex}
        />
        <Button
          variant="dark"
          compact
          iconRight="chevron-forward"
          label=""
          accessibilityLabel={t('today.next')}
          onPress={() => setDate(addDays(date, 1))}
          style={styles.navArrow}
        />
      </View>

      <VerseOfDayCard date={date} />

      <DayCard
        day={day}
        onRead={
          reading
            ? () => {
                openChapter({ bookId: reading.bookId, chapter: reading.chapterFrom })
                router.navigate('/')
              }
            : undefined
        }
      />

      {reading ? (
        chapters.map((ch) => <PlanChapter key={`${reading.bookId}-${ch}`} bookId={reading.bookId} chapter={ch} />)
      ) : (
        <MessageState icon="calendar-outline" title={t('lec.no_reading')} />
      )}
      <AppText variant="caption" muted style={styles.note}>
        {t('cal.plan_intro')}
      </AppText>
    </ScrollView>
  )
}

function PlanChapter({ bookId, chapter }: { bookId: number; chapter: number }) {
  const { t, locale } = useT()
  const { colors } = useTheme()
  const versionId = usePreferences((s) => s.versionId)
  const fontScale = usePreferences((s) => s.fontScale)
  const versionName = useVersions().data?.versions.find((v) => v.id === versionId)?.name ?? versionId
  const query = useChapter({ versionId, bookId, chapter })
  const size = Math.round(17 * fontScale)

  return (
    <View style={[styles.chapter, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <AppText variant="subheading" color={colors.brand}>
        {bookName(bookId, locale)} {chapter}
      </AppText>
      <AppText variant="label" muted>
        {versionName}
      </AppText>
      {query.isPending ? (
        <LoadingState />
      ) : query.isError ? (
        isContentUnavailable(query.error) && query.error.reason === 'nt_only' ? (
          <MessageState icon="book-outline" title={t('reader.nt_only_title')} description={t('reader.nt_only_desc')} />
        ) : (
          <ErrorState onRetry={() => void query.refetch()} />
        )
      ) : (
        <Text style={[styles.text, { color: colors.text, fontSize: size, lineHeight: Math.round(size * 1.65) }]}>
          {query.data.verses.map((v) => (
            <Text key={v.verse}>
              <Text style={[styles.num, { color: colors.verseNumber, fontSize: Math.round(size * 0.65) }]}>{v.verse} </Text>
              {v.text}{' '}
            </Text>
          ))}
        </Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg },
  dateNav: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  flex: { flex: 1 },
  navArrow: { minWidth: 72 },
  chapter: { borderWidth: 1, borderRadius: 4, padding: spacing.lg, gap: spacing.sm },
  text: { fontFamily: fonts.regular },
  num: { fontFamily: fonts.bold },
  note: { textAlign: 'center' },
})
