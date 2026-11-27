import { useState } from 'react'
import { ScrollView, StyleSheet } from 'react-native'
import { router } from 'expo-router'
import { parseISODate } from '@litabible/core'
import { useDailyReading, useMonthCalendar } from '@litabible/hooks'
import { AppText, Button, DayCard, MonthCalendar, spacing, useT } from '@litabible/ui'
import { usePreferences } from '@/store/preferences'

/** Website "Calendrier": a month of the Bible reading plan. */
export default function CalendarScreen() {
  const { t, locale } = useT()
  const selectedDate = usePreferences((s) => s.selectedDate)
  const setSelectedDate = usePreferences((s) => s.setSelectedDate)
  const openChapter = usePreferences((s) => s.openChapter)
  const initial = parseISODate(selectedDate)
  const [month, setMonth] = useState({ year: initial.getFullYear(), month: initial.getMonth() + 1 })
  const days = useMonthCalendar(month.year, month.month, locale)
  const day = useDailyReading(selectedDate, locale)

  const changeMonth = (delta: -1 | 1) =>
    setMonth(({ year, month: m }) => {
      const next = m + delta
      if (next < 1) return { year: year - 1, month: 12 }
      if (next > 12) return { year: year + 1, month: 1 }
      return { year, month: next }
    })

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <AppText variant="heading">{t('cal.plan_title')}</AppText>
      <AppText muted>{t('cal.plan_intro')}</AppText>
      <MonthCalendar
        year={month.year}
        month={month.month}
        days={days}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        onChangeMonth={changeMonth}
      />
      <DayCard
        day={day}
        onRead={
          day.reading
            ? () => {
                openChapter({ bookId: day.reading!.bookId, chapter: day.reading!.chapterFrom })
                router.navigate('/')
              }
            : undefined
        }
      />
      <Button variant="outline" icon="sunny-outline" label={t('today.title')} onPress={() => router.navigate('/today')} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg },
})
