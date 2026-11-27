import { memo, type ComponentProps, type ReactNode } from 'react'
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../theme/ThemeProvider'
import { fontSize, fonts, radius, spacing } from '../theme/tokens'

export type IconName = ComponentProps<typeof Ionicons>['name']

type TextVariant = 'title' | 'heading' | 'subheading' | 'body' | 'caption' | 'label'

const variantStyles: Record<TextVariant, TextStyle> = {
  title: { fontFamily: fonts.bold, fontSize: fontSize.xxl, lineHeight: 34 },
  heading: { fontFamily: fonts.bold, fontSize: fontSize.xl, lineHeight: 28 },
  subheading: { fontFamily: fonts.semibold, fontSize: fontSize.lg, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: fontSize.md, lineHeight: 24 },
  caption: { fontFamily: fonts.regular, fontSize: fontSize.sm, lineHeight: 20 },
  label: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    lineHeight: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
}

export interface AppTextProps extends TextProps {
  variant?: TextVariant
  muted?: boolean
  color?: string
}

export function AppText({ variant = 'body', muted, color, style, children, ...rest }: AppTextProps) {
  const { colors } = useTheme()
  // Android measures `textTransform: 'uppercase'` text with its lowercase width,
  // which clips labels inside rows ("VERSET DU" for "Verset du jour"):
  // plain-string labels are upper-cased here instead.
  const upper = variant === 'label' && typeof children === 'string'
  return (
    <Text
      {...rest}
      style={[
        variantStyles[variant],
        upper && styles.noTransform,
        { color: color ?? (muted ? colors.textMuted : colors.text) },
        style,
      ]}
    >
      {upper ? children.toLocaleUpperCase() : children}
    </Text>
  )
}

export interface ButtonProps {
  label: string
  onPress: () => void
  variant?: 'primary' | 'dark' | 'accent' | 'outline' | 'ghost'
  icon?: IconName
  iconRight?: IconName
  disabled?: boolean
  loading?: boolean
  compact?: boolean
  style?: StyleProp<ViewStyle>
  accessibilityHint?: string
  /** Defaults to `label`; required for icon-only buttons (empty label). */
  accessibilityLabel?: string
}

/** The website uses square blue/black buttons with uppercase labels — mirrored here. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  iconRight,
  disabled,
  loading,
  compact,
  style,
  accessibilityHint,
  accessibilityLabel,
}: ButtonProps) {
  const { colors } = useTheme()
  const palette = {
    primary: { bg: colors.brand, fg: colors.onBrand, border: colors.brand },
    dark: { bg: colors.black, fg: colors.onBlack, border: colors.black },
    accent: { bg: colors.accent, fg: colors.onAccent, border: colors.accent },
    outline: { bg: 'transparent', fg: colors.brand, border: colors.brand },
    ghost: { bg: 'transparent', fg: colors.brand, border: 'transparent' },
  }[variant]
  const inactive = disabled || loading
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        compact && styles.buttonCompact,
        { backgroundColor: palette.bg, borderColor: palette.border, opacity: inactive ? 0.5 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} size="small" />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={compact ? 14 : 18} color={palette.fg} />}
          {label ? (
            <Text style={[styles.buttonLabel, compact && styles.buttonLabelCompact, { color: palette.fg }]}>
              {label}
            </Text>
          ) : null}
          {iconRight && <Ionicons name={iconRight} size={compact ? 14 : 18} color={palette.fg} />}
        </>
      )}
    </Pressable>
  )
}

export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  color,
  size = 22,
  disabled,
  style,
}: {
  icon: IconName
  onPress: () => void
  accessibilityLabel: string
  color?: string
  size?: number
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}) {
  const { colors } = useTheme()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.iconButton, { opacity: disabled ? 0.35 : pressed ? 0.6 : 1 }, style]}
    >
      <Ionicons name={icon} size={size} color={color ?? colors.text} />
    </Pressable>
  )
}

export function Card({ children, style, padded = true }: { children: ReactNode; style?: StyleProp<ViewStyle>; padded?: boolean }) {
  const { colors } = useTheme()
  return (
    <View
      style={[
        styles.card,
        padded && { padding: spacing.lg },
        { backgroundColor: colors.surface, borderColor: colors.border },
        style,
      ]}
    >
      {children}
    </View>
  )
}

export const Chip = memo(function Chip({
  label,
  selected,
  onPress,
  icon,
}: {
  label: string
  selected?: boolean
  onPress?: () => void
  icon?: IconName
}) {
  const { colors } = useTheme()
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? colors.brand : colors.surface,
          borderColor: selected ? colors.brand : colors.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      {icon && <Ionicons name={icon} size={14} color={selected ? colors.onBrand : colors.text} />}
      <Text style={[styles.chipLabel, { color: selected ? colors.onBrand : colors.text }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  )
})

/** Tab strip styled like the website's "Old Testament / New Testament" tabs. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}) {
  const { colors } = useTheme()
  return (
    <View accessibilityRole="tablist" style={[styles.segmented, { backgroundColor: colors.surfaceMuted }]}>
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(opt.value)}
            style={[styles.segment, active && { backgroundColor: colors.brand }]}
          >
            <Text
              style={[styles.segmentLabel, { color: active ? colors.onBrand : colors.text }]}
              numberOfLines={1}
            >
              {opt.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme()
  return <View style={[{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }, style]} />
}

export function ListRow({
  title,
  subtitle,
  icon,
  right,
  onPress,
  selected,
  accessibilityHint,
}: {
  title: string
  subtitle?: string
  icon?: IconName
  right?: ReactNode
  onPress?: () => void
  selected?: boolean
  accessibilityHint?: string
}) {
  const { colors } = useTheme()
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={{ selected: !!selected }}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: pressed ? colors.surfaceMuted : selected ? colors.selection : colors.surface },
      ]}
    >
      {icon && <Ionicons name={icon} size={22} color={colors.brand} style={styles.rowIcon} />}
      <View style={styles.rowBody}>
        <AppText variant="body" style={selected ? { fontFamily: fonts.semibold } : undefined} numberOfLines={2}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" muted numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right ?? (selected ? <Ionicons name="checkmark" size={20} color={colors.brand} /> : null)}
      {onPress && !right && !selected ? <Ionicons name="chevron-forward" size={18} color={colors.textMuted} /> : null}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  noTransform: { textTransform: 'none' },
  button: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    borderWidth: 1.5,
    borderRadius: radius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  buttonCompact: { minHeight: 36, paddingHorizontal: spacing.md },
  buttonLabel: { fontFamily: fonts.bold, fontSize: fontSize.sm, textTransform: 'uppercase', letterSpacing: 0.4 },
  buttonLabelCompact: { fontSize: fontSize.xs },
  iconButton: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  chipLabel: { fontFamily: fonts.semibold, fontSize: fontSize.sm },
  segmented: { flexDirection: 'row', borderRadius: radius.sm, overflow: 'hidden' },
  segment: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.sm },
  segmentLabel: { fontFamily: fonts.bold, fontSize: fontSize.xs, textTransform: 'uppercase', letterSpacing: 0.4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  rowIcon: { width: 26 },
  rowBody: { flex: 1, gap: 2 },
})
