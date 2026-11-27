import Constants from 'expo-constants'
import { Alert, Linking, ScrollView, StyleSheet, Switch, View } from 'react-native'
import { router } from 'expo-router'
import { LITABIBLE_LINKS } from '@litabible/core'
import {
  AppText,
  Chip,
  Divider,
  LOCALE_OPTIONS,
  ListRow,
  spacing,
  useT,
  useTheme,
  type ColorSchemePreference,
} from '@litabible/ui'
import { usePreferences } from '@/store/preferences'
import { useHighlights } from '@/store/highlights'
import { useEnableVerseOfDay } from '@/features/verse-of-day/useVerseOfDay'
import { formatTime } from '@/features/verse-of-day/notifications'

/** Times offered for the verse-of-the-day notification. */
const VOTD_HOURS = [6, 7, 8, 12, 18, 21] as const

const ABOUT_SECTIONS = ['missions', 'organisation', 'realisations', 'questions', 'conditions', 'mentions'] as const

export default function MoreScreen() {
  const { t } = useT()
  const { colors } = useTheme()
  const locale = usePreferences((s) => s.locale)
  const setLocale = usePreferences((s) => s.setLocale)
  const colorScheme = usePreferences((s) => s.colorScheme)
  const setColorScheme = usePreferences((s) => s.setColorScheme)
  const highlightCount = useHighlights((s) => Object.keys(s.colors).length)
  const clearHighlights = useHighlights((s) => s.clearAll)
  const verseOfDay = usePreferences((s) => s.verseOfDay)
  const setVerseOfDay = usePreferences((s) => s.setVerseOfDay)
  const enableVerseOfDay = useEnableVerseOfDay()


  const confirmClear = () =>
    Alert.alert(t('more.clear_highlights'), t('more.clear_highlights_confirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('more.clear_highlights'), style: 'destructive', onPress: clearHighlights },
    ])

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Section title={t('more.community')}>
        <ListRow icon="videocam" title={t('nav.rdv')} subtitle={t('rdv.time')} onPress={() => router.push('/sunday')} />
        <Divider />
        <ListRow icon="logo-whatsapp" title={t('more.whatsapp')} onPress={() => void Linking.openURL(LITABIBLE_LINKS.whatsappGroup)} />
        <Divider />
        <ListRow icon="chatbubbles" title={t('more.whatsapp_chat')} onPress={() => void Linking.openURL(LITABIBLE_LINKS.whatsappChat)} />
        <Divider />
        <ListRow icon="logo-facebook" title={t('more.facebook')} onPress={() => void Linking.openURL(LITABIBLE_LINKS.facebook)} />
        <Divider />
        <ListRow icon="logo-youtube" title={t('more.youtube')} onPress={() => void Linking.openURL(LITABIBLE_LINKS.youtube)} />
        <Divider />
        <ListRow icon="mail" title={t('nav.contact')} onPress={() => router.push('/contact')} />
      </Section>

      <Section title={t('more.about')}>
        {ABOUT_SECTIONS.map((id, i) => (
          <View key={id}>
            {i > 0 ? <Divider /> : null}
            <ListRow title={t(`apropos.${id}`)} onPress={() => router.push({ pathname: '/about/[section]', params: { section: id } })} />
          </View>
        ))}
        <Divider />
        <ListRow icon="globe-outline" title={t('more.website')} onPress={() => void Linking.openURL(LITABIBLE_LINKS.website)} />
      </Section>

      <Section title={t('more.settings')}>
        <View style={styles.setting}>
          <AppText variant="label" muted>
            {t('more.language')}
          </AppText>
          <View style={styles.chips}>
            {LOCALE_OPTIONS.map((l) => (
              <Chip key={l.code} label={l.name} selected={l.code === locale} onPress={() => setLocale(l.code)} />
            ))}
          </View>
        </View>
        <Divider />
        <View style={styles.setting}>
          <AppText variant="label" muted>
            {t('more.theme')}
          </AppText>
          <View style={styles.chips}>
            {(['system', 'light', 'dark'] as ColorSchemePreference[]).map((s) => (
              <Chip key={s} label={t(`more.theme.${s}`)} selected={s === colorScheme} onPress={() => setColorScheme(s)} />
            ))}
          </View>
        </View>
        <Divider />
        <View style={styles.setting}>
          <View style={styles.switchRow}>
            <View style={styles.flex}>
              <AppText variant="body">{t('votd.setting')}</AppText>
              <AppText variant="caption" muted>
                {t('votd.setting_desc', { time: formatTime(verseOfDay.hour, verseOfDay.minute, locale) })}
              </AppText>
            </View>
            <Switch
              accessibilityLabel={t('votd.setting')}
              value={verseOfDay.enabled}
              onValueChange={(on) => (on ? void enableVerseOfDay() : setVerseOfDay({ enabled: false }))}
              trackColor={{ true: colors.brand, false: colors.border }}
              thumbColor={verseOfDay.enabled ? colors.accent : '#f4f3f4'}
            />
          </View>
          {verseOfDay.enabled ? (
            <View style={styles.chips} accessibilityLabel={t('votd.time')}>
              {VOTD_HOURS.map((h) => (
                <Chip
                  key={h}
                  label={formatTime(h, 0, locale)}
                  selected={verseOfDay.hour === h && verseOfDay.minute === 0}
                  onPress={() => setVerseOfDay({ hour: h, minute: 0 })}
                />
              ))}
            </View>
          ) : null}
        </View>
        <Divider />
        <ListRow
          icon="color-wand-outline"
          title={t('more.clear_highlights')}
          subtitle={t('more.highlights_count', { n: highlightCount })}
          onPress={highlightCount > 0 ? confirmClear : undefined}
        />
      </Section>

      <AppText variant="caption" muted style={[styles.version, { color: colors.textMuted }]}>
        LitaBible · {t('more.version', { v: Constants.expoConfig?.version ?? '1.0.0' })}
      </AppText>
    </ScrollView>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors } = useTheme()
  return (
    <View style={styles.section}>
      <AppText variant="label" muted style={styles.sectionTitle}>
        {title}
      </AppText>
      <View style={[styles.sectionBody, { backgroundColor: colors.surface, borderColor: colors.border }]}>{children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.xl },
  section: { gap: spacing.sm },
  sectionTitle: { paddingHorizontal: spacing.xs },
  sectionBody: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 4, overflow: 'hidden' },
  setting: { padding: spacing.lg, gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  version: { textAlign: 'center' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
})
