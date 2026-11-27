import { useMemo, useState } from 'react'
import { AccessibilityInfo, Pressable, RefreshControl, ScrollView, StyleSheet, TextInput, View } from 'react-native'
import { router } from 'expo-router'
import * as Haptics from 'expo-haptics'
import { Ionicons } from '@expo/vector-icons'
import {
  groupBibleLanguages,
  pickVersionForLanguage,
  type AudioBible,
  type BibleLanguage,
  type BibleVersion,
} from '@litabible/core'
import { useAudioVersions, useVersions } from '@litabible/hooks'
import { AppText, ErrorState, LOCALE_OPTIONS, LoadingState, fonts, radius, spacing, useT, useTheme } from '@litabible/ui'
import { usePreferences } from '@/store/preferences'

/**
 * "Langues" tab — website "Available languages" section: every language of
 * the catalogue (African languages first), what can be read / heard in it,
 * and the languages coming soon. Choosing one switches the Bible (text and,
 * when available, audio) to that language; the app menus keep the UI language.
 */
export default function LanguagesScreen() {
  const { t, locale } = useT()
  const { colors } = useTheme()
  const versions = useVersions()
  const audios = useAudioVersions()
  const versionId = usePreferences((s) => s.versionId)
  const chooseBible = usePreferences((s) => s.chooseBible)

  const [filter, setFilter] = useState('')
  const languages = useMemo(
    () => (versions.data ? groupBibleLanguages(versions.data, audios.data ?? []) : []),
    [versions.data, audios.data],
  )
  const currentLanguage = versions.data?.versions.find((v) => v.id === versionId)?.language

  if (versions.isPending) return <LoadingState />
  if (versions.isError) return <ErrorState onRetry={() => void versions.refetch()} />

  const announce = (name: string) => {
    void Haptics.selectionAsync().catch(() => undefined)
    AccessibilityInfo.announceForAccessibility(t('languages.switched', { name }))
  }

  const read = (language: BibleLanguage, version: BibleVersion) => {
    chooseBible(version.id)
    announce(language.name)
    router.navigate('/')
  }

  const listen = (language: BibleLanguage, recording: AudioBible) => {
    const versionId = recording.textVersionId ?? pickVersionForLanguage(language)?.id
    if (!versionId) return
    chooseBible(versionId, { audioId: recording.id, listen: true })
    announce(language.name)
    router.navigate('/')
  }

  const films = (language: BibleLanguage) => {
    if (!language.arclightLanguageId) return
    void Haptics.selectionAsync().catch(() => undefined)
    router.push({ pathname: '/films/[lang]', params: { lang: String(language.arclightLanguageId), name: language.name } })
  }

  const query = normalize(filter)
  const shown = query ? languages.filter((l) => normalize(l.name).includes(query) || l.code === query) : languages
  const local = shown.filter((l) => l.local)
  const international = shown.filter((l) => !l.local)
  const uiLanguage = LOCALE_OPTIONS.find((l) => l.code === locale)?.name ?? locale
  // Website "Coming soon" list: local languages whose Bible text is not available yet.
  const textComingSoon = languages.filter((l) => l.local && l.versions.length === 0).map((l) => l.name)

  const renderCard = (language: BibleLanguage) => (
    <LanguageCard
      key={language.code}
      language={language}
      current={language.code === currentLanguage}
      currentVersionId={versionId}
      onRead={(v) => read(language, v)}
      onListen={(a) => listen(language, a)}
      onFilms={() => films(language)}
    />
  )

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={versions.isRefetching}
          onRefresh={() => {
            void versions.refetch()
            void audios.refetch()
          }}
          tintColor={colors.brand}
          colors={[colors.brand]}
        />
      }
    >
      <View style={styles.intro}>
        <AppText variant="title">{t('bible.languages_title')}</AppText>
        <AppText muted>{t('bible.languages_intro')}</AppText>
        <View style={styles.legend}>
          <Legend icon="book-outline" label={t('bible.lang_text')} />
          <Legend icon="headset-outline" label={t('bible.lang_audio')} />
        </View>
      </View>

      <View style={[styles.filter, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Ionicons name="search" size={20} color={colors.textMuted} />
        <TextInput
          value={filter}
          onChangeText={setFilter}
          placeholder={t('languages.filter_ph')}
          placeholderTextColor={colors.textMuted}
          style={[styles.filterInput, { color: colors.text }]}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          accessibilityLabel={t('languages.filter_ph')}
        />
        {filter ? (
          <Pressable onPress={() => setFilter('')} accessibilityRole="button" accessibilityLabel={t('common.close')} hitSlop={8}>
            <Ionicons name="close-circle" size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {local.length > 0 ? (
        <>
          <SectionTitle icon="earth" title={t('languages.local_section')} />
          {local.map(renderCard)}
        </>
      ) : null}

      {international.length > 0 ? (
        <>
          <SectionTitle icon="globe-outline" title={t('languages.international_section')} />
          {international.map(renderCard)}
        </>
      ) : null}

      {shown.length === 0 ? (
        <AppText muted style={styles.hint}>
          {t('languages.filter_none', { q: filter.trim() })}
        </AppText>
      ) : null}

      <View style={[styles.soon, { borderTopColor: colors.border }]}>
        <AppText variant="subheading">{t('bible.coming_soon')}</AppText>
        <View style={styles.soonChips}>
          {textComingSoon.map((name) => (
            <View key={name} style={[styles.soonChip, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
              <AppText style={styles.soonText} muted>
                {name}
              </AppText>
            </View>
          ))}
        </View>
        <AppText variant="caption" muted>
          {t('bible.coming_soon_desc')}
        </AppText>
      </View>

      <AppText variant="caption" muted style={styles.hint}>
        {t('languages.app_language_hint', { lang: uiLanguage })}
      </AppText>
      <AppText variant="caption" muted style={styles.hint}>
        {t('languages.sources')}
      </AppText>
    </ScrollView>
  )
}

function LanguageCard({
  language,
  current,
  currentVersionId,
  onRead,
  onListen,
  onFilms,
}: {
  language: BibleLanguage
  current: boolean
  currentVersionId: string
  onRead: (version: BibleVersion) => void
  onListen: (recording: AudioBible) => void
  onFilms: () => void
}) {
  const { t } = useT()
  const { colors } = useTheme()
  const preferred = pickVersionForLanguage(language, currentVersionId)
  const recording = language.recordings.find((a) => a.textVersionId === preferred?.id) ?? language.recordings[0]
  const hasText = preferred !== undefined
  const counts = !hasText
    ? t('languages.film_only_counts')
    : language.recordings.length
      ? t('languages.counts', { v: language.versions.length, a: language.recordings.length })
      : t('languages.counts_text', { v: language.versions.length })

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: current ? colors.brand : colors.border },
        current && styles.cardCurrent,
      ]}
    >
      <View style={styles.cardHeader}>
        <AppText variant="heading" style={styles.flex}>
          {language.name}
        </AppText>
        {current ? (
          <View style={[styles.badge, { backgroundColor: colors.accent }]}>
            <Ionicons name="checkmark" size={12} color={colors.onAccent} />
            <AppText style={styles.badgeText} color={colors.onAccent}>
              {t('languages.current')}
            </AppText>
          </View>
        ) : null}
      </View>
      <AppText variant="caption" muted>
        {counts}
      </AppText>

      {language.versions.length > 1 ? (
        <View style={styles.versions} accessibilityLabel={t('languages.choose_version')}>
          {language.versions.map((v) => {
            const selected = current && v.id === currentVersionId
            return (
              <Pressable
                key={v.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={v.name}
                onPress={() => onRead(v)}
                style={({ pressed }) => [
                  styles.versionChip,
                  {
                    borderColor: selected ? colors.brand : colors.border,
                    backgroundColor: selected ? colors.brand : colors.surfaceMuted,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <AppText style={styles.versionText} color={selected ? colors.onBrand : colors.text} numberOfLines={1}>
                  {v.id}
                  {v.ntOnly ? ' · NT' : ''}
                </AppText>
              </Pressable>
            )
          })}
        </View>
      ) : null}

      <View style={styles.actions}>
        {hasText ? (
          <ActionButton icon="book-outline" label={t('bible.read')} variant="outline" onPress={() => onRead(preferred)} />
        ) : (
          <Soon label={t('languages.text_soon')} />
        )}
        {recording ? (
          <ActionButton icon="headset" label={t('bible.listen')} variant="solid" onPress={() => onListen(recording)} />
        ) : hasText && !language.arclightLanguageId ? (
          <Soon label={t('bible.audio_soon')} />
        ) : null}
        {language.arclightLanguageId ? (
          <ActionButton
            icon="film-outline"
            label={t('languages.films')}
            variant={hasText ? 'outline' : 'solid'}
            onPress={onFilms}
            accessibilityHint={t('languages.films_hint')}
          />
        ) : null}
      </View>
    </View>
  )
}

function Soon({ label }: { label: string }) {
  const { colors } = useTheme()
  return (
    <View style={[styles.soonAudio, { borderColor: colors.border }]}>
      <AppText variant="caption" muted>
        {label}
      </AppText>
    </View>
  )
}

function ActionButton({
  icon,
  label,
  variant,
  onPress,
  accessibilityHint,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name']
  label: string
  variant: 'outline' | 'solid'
  onPress: () => void
  accessibilityHint?: string
}) {
  const { colors } = useTheme()
  const solid = variant === 'solid'
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        {
          backgroundColor: solid ? colors.brand : 'transparent',
          borderColor: colors.brand,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Ionicons name={icon} size={18} color={solid ? colors.onBrand : colors.brand} />
      <AppText style={styles.actionText} color={solid ? colors.onBrand : colors.brand}>
        {label}
      </AppText>
    </Pressable>
  )
}

function SectionTitle({ icon, title }: { icon: React.ComponentProps<typeof Ionicons>['name']; title: string }) {
  const { colors } = useTheme()
  return (
    <View style={styles.sectionTitle} accessibilityRole="header">
      <Ionicons name={icon} size={18} color={colors.brand} />
      <AppText variant="label" color={colors.brand}>
        {title}
      </AppText>
    </View>
  )
}

function Legend({ icon, label }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string }) {
  const { colors } = useTheme()
  return (
    <View style={styles.legendItem}>
      <Ionicons name={icon} size={16} color={colors.brand} />
      <AppText variant="caption" muted>
        {label}
      </AppText>
    </View>
  )
}

/** Accent- and case-insensitive ("ebrie" finds "Ébrié"). */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

const styles = StyleSheet.create({
  filter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 48,
  },
  filterInput: { flex: 1, fontFamily: fonts.regular, fontSize: 16, paddingVertical: spacing.sm },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  intro: { gap: spacing.xs, marginBottom: spacing.xs },
  legend: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.xs },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.sm },
  card: { borderWidth: 1, borderRadius: radius.md, padding: spacing.lg, gap: spacing.sm },
  cardCurrent: { borderWidth: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.pill },
  badgeText: { fontFamily: fonts.bold, fontSize: 11 },
  versions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  versionChip: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: 4 },
  versionText: { fontFamily: fonts.semibold, fontSize: 12 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.lg,
    minHeight: 44,
  },
  actionText: { fontFamily: fonts.bold, fontSize: 15 },
  soonAudio: { borderWidth: 1, borderStyle: 'dashed', borderRadius: radius.sm, paddingHorizontal: spacing.md, minHeight: 44, justifyContent: 'center' },
  soon: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.lg, marginTop: spacing.sm, gap: spacing.sm },
  soonChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  soonChip: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  soonText: { fontFamily: fonts.semibold },
  hint: { textAlign: 'center', marginTop: spacing.md },
})
