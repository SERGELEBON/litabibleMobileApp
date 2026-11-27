import { memo, useMemo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { parseISODate, todayISO, type DayInfo } from '@litabible/core'
import { useTheme } from '../theme/ThemeProvider'
import { LITURGICAL_COLORS, fonts, radius, spacing } from '../theme/tokens'
import { formatLongDate, formatMonthYear, useT } from '../i18n/I18nProvider'
import { AppText, Button, IconButton } from './primitives'

export function LiturgicalBadge({ color, filled = true, size = 14 }: { color: string; filled?: boolean; size?: number }) {
  const hex = LITURGICAL_COLORS[color] ?? color
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={{
        width: size,
        height: size,
        backgroundColor: filled ? hex : 'transparent',
        borderColor: hex,
        borderWidth: 2,
      }}
    />
  )
}

/** "Daily reading" poster of the website: blue band + reading title & reference. */
export function DayCard({ day, onRead }: { day: DayInfo; onRead?: () => void }) {
  const { colors } = useTheme()
  const { t, locale } = useT()
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.cardBand, { backgroundColor: colors.brand }]}>
        <AppText variant="label" color={colors.onBrand} style={styles.dim}>
          {t('lec.title')}
        </AppText>
        <AppText variant="subheading" color={colors.onBrand}>
          {formatLongDate(day.date, locale)}
        </AppText>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.inline}>
          <LiturgicalBadge color={day.color} filled={day.colorFilled} size={16} />
          <AppText variant="label" muted>
            {day.liturgicalTime}
          </AppText>
        </View>
        <AppText variant="heading" color={colors.brand}>
          {day.dayName}
        </AppText>
        {day.feast && day.feast !== day.dayName ? <AppText variant="subheading">{day.feast}</AppText> : null}
        {onRead ? (
          <Button label={t('today.read_in_bible')} icon="book-outline" onPress={onRead} style={styles.cta} />
        ) : null}
      </View>
    </View>
  )
}

const WEEK_KEYS = ['cal.weekday.mon', 'cal.weekday.tue', 'cal.weekday.wed', 'cal.weekday.thu', 'cal.weekday.fri', 'cal.weekday.sat', 'cal.weekday.sun']

/** Month grid (Monday first, like the website calendar) with the reading-plan colour of each day. */
export function MonthCalendar({
  year,
  month,
  days,
  selectedDate,
  onSelectDate,
  onChangeMonth,
}: {
  year: number
  month: number
  days: readonly DayInfo[]
  selectedDate: string
  onSelectDate: (iso: string) => void
  onChangeMonth: (delta: -1 | 1) => void
}) {
  const { colors } = useTheme()
  const { t, locale } = useT()
  const today = todayISO()
  const cells = useMemo(() => {
    const first = parseISODate(days[0]?.date ?? `${year}-${String(month).padStart(2, '0')}-01`)
    const offset = (first.getDay() + 6) % 7 // Monday = 0
    const out: (DayInfo | null)[] = Array.from({ length: offset }, () => null)
    out.push(...days)
    while (out.length % 7 !== 0) out.push(null)
    return out
  }, [days, year, month])

  return (
    <View style={[styles.calendar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.monthHeader}>
        <IconButton icon="chevron-back" onPress={() => onChangeMonth(-1)} accessibilityLabel={t('cal.prev_month')} />
        <AppText variant="subheading" style={styles.center}>
          {formatMonthYear(year, month, locale)}
        </AppText>
        <IconButton icon="chevron-forward" onPress={() => onChangeMonth(1)} accessibilityLabel={t('cal.next_month')} />
      </View>
      <View style={styles.week}>
        {WEEK_KEYS.map((k) => (
          <AppText key={k} variant="label" muted style={styles.weekday}>
            {t(k).slice(0, 3)}
          </AppText>
        ))}
      </View>
      <View style={styles.grid}>
        {cells.map((day, i) =>
          day ? (
            <DayCell
              key={day.date}
              day={day}
              isToday={day.date === today}
              isSelected={day.date === selectedDate}
              onPress={onSelectDate}
            />
          ) : (
            <View key={`empty-${i}`} style={styles.cell} />
          ),
        )}
      </View>
    </View>
  )
}

const DayCell = memo(function DayCell({
  day,
  isToday,
  isSelected,
  onPress,
}: {
  day: DayInfo
  isToday: boolean
  isSelected: boolean
  onPress: (iso: string) => void
}) {
  const { colors } = useTheme()
  const n = Number(day.date.slice(8))
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      accessibilityLabel={`${n}, ${day.dayName}`}
      onPress={() => onPress(day.date)}
      style={styles.cell}
    >
      <View
        style={[
          styles.dayCircle,
          isSelected && { backgroundColor: colors.brand },
          !isSelected && isToday && { borderColor: colors.brand, borderWidth: 2 },
        ]}
      >
        <AppText style={{ fontFamily: isToday || isSelected ? fonts.bold : fonts.regular }} color={isSelected ? colors.onBrand : colors.text}>
          {n}
        </AppText>
      </View>
      <View style={[styles.dot, { backgroundColor: LITURGICAL_COLORS[day.color] ?? colors.brand }]} />
    </Pressable>
  )
})

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.sm, overflow: 'hidden' },
  cardBand: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: 2 },
  cardBody: { padding: spacing.lg, gap: spacing.sm },
  cta: { marginTop: spacing.sm },
  inline: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dim: { opacity: 0.85 },
  center: { flex: 1, textAlign: 'center' },
  calendar: { borderWidth: 1, borderRadius: radius.sm, paddingBottom: spacing.sm },
  monthHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.xs },
  week: { flexDirection: 'row', paddingHorizontal: spacing.xs },
  weekday: { flex: 1, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.xs },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  dayCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 5, height: 5, borderRadius: 3 },
})
