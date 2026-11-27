import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { AppText, IconButton, fonts, radius, spacing, useT } from '@litabible/ui'
import { LanguageButton } from '@/components/LanguageButton'

const BRAND = '#1a4fa0'

export interface ReaderTopBarProps {
  reference: string
  versionLabel: string
  busy?: boolean
  onPickBook: () => void
  onPickVersion: () => void
  onSearch: () => void
  onToggleFont: () => void
  onListen: () => void
  listening: boolean
}

/** Blue band like the website header, with YouVersion-style "pill" pickers. */
export function ReaderTopBar({
  reference,
  versionLabel,
  busy,
  onPickBook,
  onPickVersion,
  onSearch,
  onToggleFont,
  onListen,
  listening,
}: ReaderTopBarProps) {
  const insets = useSafeAreaInsets()
  const { t } = useT()
  return (
    <View style={[styles.bar, { paddingTop: insets.top + spacing.xs }]}>
      <LanguageButton />
      <Pill label={reference} onPress={onPickBook} accessibilityLabel={t('reader.select_book')} grow />
      <Pill label={versionLabel} onPress={onPickVersion} accessibilityLabel={t('reader.select_version')} />
      {busy ? <ActivityIndicator color="#fff" size="small" style={styles.busy} /> : null}
      <IconButton icon="search" color="#fff" onPress={onSearch} accessibilityLabel={t('reader.search')} />
      <IconButton icon="contrast" color="#fff" size={20} onPress={onToggleFont} accessibilityLabel={t('reader.display')} />
      <IconButton
        icon={listening ? 'headset' : 'headset-outline'}
        color={listening ? '#f5c518' : '#fff'}
        onPress={onListen}
        accessibilityLabel={t('reader.listen')}
      />
    </View>
  )
}

function Pill({
  label,
  onPress,
  accessibilityLabel,
  grow,
}: {
  label: string
  onPress: () => void
  accessibilityLabel: string
  grow?: boolean
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${accessibilityLabel}: ${label}`}
      onPress={onPress}
      style={({ pressed }) => [styles.pill, grow && styles.grow, { opacity: pressed ? 0.8 : 1 }]}
    >
      <AppText numberOfLines={1} color="#fff" style={styles.pillText}>
        {label}
      </AppText>
      <Ionicons name="chevron-down" size={14} color="#fff" />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: BRAND,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
    gap: 4,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.16)',
    maxWidth: 150,
  },
  grow: { flexShrink: 1 },
  pillText: { fontFamily: fonts.bold, fontSize: 14 },
  busy: { marginHorizontal: 2 },
})
