import { Pressable, StyleSheet, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../../theme/ThemeProvider'
import { HIGHLIGHT_COLORS, radius, spacing } from '../../theme/tokens'
import { useT } from '../../i18n/I18nProvider'
import { AppText, IconButton } from '../primitives'

export interface VerseActionBarProps {
  reference: string
  count: number
  onHighlight: (color: string) => void
  onRemoveHighlight: () => void
  onCopy: () => void
  onShare: () => void
  onClear: () => void
}

/** Bottom sheet-like bar shown while verses are selected (website highlight toolbar). */
export function VerseActionBar({
  reference,
  count,
  onHighlight,
  onRemoveHighlight,
  onCopy,
  onShare,
  onClear,
}: VerseActionBarProps) {
  const { colors } = useTheme()
  const { t } = useT()
  return (
    <View
      style={[styles.bar, { backgroundColor: colors.surface, borderColor: colors.border }]}
      accessibilityLabel={t('reader.n_selected', { n: count })}
    >
      <View style={styles.header}>
        <AppText variant="subheading" numberOfLines={1} style={styles.reference}>
          {reference}
        </AppText>
        <IconButton icon="close" onPress={onClear} accessibilityLabel={t('reader.clear_selection')} />
      </View>
      <View style={styles.colors}>
        {HIGHLIGHT_COLORS.map((c) => (
          <Pressable
            key={c.hex}
            accessibilityRole="button"
            accessibilityLabel={c.key}
            onPress={() => onHighlight(c.hex)}
            hitSlop={4}
            style={({ pressed }) => [
              styles.swatch,
              { backgroundColor: c.hex, borderColor: colors.border, transform: [{ scale: pressed ? 0.9 : 1 }] },
            ]}
          />
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('reader.remove_highlight')}
          onPress={onRemoveHighlight}
          style={[styles.swatch, styles.eraser, { borderColor: colors.border }]}
        >
          <Ionicons name="close" size={18} color={colors.textMuted} />
        </Pressable>
      </View>
      <View style={styles.actions}>
        <Action icon="copy-outline" label={t('reader.copy')} onPress={onCopy} color={colors.brand} />
        <Action icon="share-social-outline" label={t('reader.share')} onPress={onShare} color={colors.brand} />
      </View>
    </View>
  )
}

function Action({
  icon,
  label,
  onPress,
  color,
}: {
  icon: 'copy-outline' | 'share-social-outline'
  label: string
  onPress: () => void
  color: string
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.action}>
      <Ionicons name={icon} size={20} color={color} />
      <AppText variant="label" color={color}>
        {label}
      </AppText>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  bar: {
    borderTopWidth: 1,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.sm,
    elevation: 12,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -2 },
  },
  header: { flexDirection: 'row', alignItems: 'center' },
  reference: { flex: 1 },
  colors: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  swatch: { width: 36, height: 36, borderRadius: 18, borderWidth: 1 },
  eraser: { alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: spacing.xs },
  action: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: spacing.lg },
})
