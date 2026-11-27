import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { closeOrHome } from '@/lib/navigation'
import { Ionicons } from '@expo/vector-icons'
import type { Locale } from '@litabible/core'
import { AppText, LOCALE_OPTIONS, fonts, radius, spacing, translate, useT, useTheme } from '@litabible/ui'
import { DEFAULT_VERSION_BY_LOCALE } from '@/lib/defaults'
import { usePreferences } from '@/store/preferences'

/** Language picker — opened from the header button and automatically on first launch. */
export default function LanguageScreen() {
  const { locale } = useT()
  const { colors } = useTheme()
  const setLocale = usePreferences((s) => s.setLocale)

  const choose = (code: Locale) => {
    setLocale(code)
    closeOrHome()
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Ionicons name="globe-outline" size={48} color={colors.brand} style={styles.icon} />
      {/* Shown in every language so anyone can find their own. */}
      <AppText variant="heading" style={styles.center}>
        {LOCALE_OPTIONS.map((l) => translate(l.code, 'language.choose')).join(' · ')}
      </AppText>
      <View style={styles.options}>
        {LOCALE_OPTIONS.map((l) => {
          const selected = l.code === locale
          return (
            <Pressable
              key={l.code}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={l.name}
              onPress={() => choose(l.code)}
              style={({ pressed }) => [
                styles.option,
                {
                  backgroundColor: selected ? colors.brand : colors.surface,
                  borderColor: selected ? colors.brand : colors.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <View style={[styles.code, { backgroundColor: selected ? '#f5c518' : colors.surfaceMuted }]}>
                <AppText style={styles.codeText} color="#1a1a1a">
                  {l.label}
                </AppText>
              </View>
              <View style={styles.flex}>
                <AppText variant="subheading" color={selected ? colors.onBrand : colors.text}>
                  {l.name}
                </AppText>
                <AppText variant="caption" color={selected ? colors.onBrand : colors.textMuted}>
                  {translate(l.code, 'bible.version')}: {DEFAULT_VERSION_BY_LOCALE[l.code]}
                </AppText>
              </View>
              {selected ? <Ionicons name="checkmark-circle" size={26} color="#f5c518" /> : null}
            </Pressable>
          )
        })}
      </View>
      <AppText muted style={styles.center}>
        {translate(locale, 'language.hint')}
      </AppText>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl, gap: spacing.lg },
  icon: { alignSelf: 'center' },
  center: { textAlign: 'center' },
  options: { gap: spacing.md },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    minHeight: 72,
    paddingHorizontal: spacing.lg,
    borderWidth: 1.5,
    borderRadius: radius.md,
  },
  code: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  codeText: { fontFamily: fonts.bold },
  flex: { flex: 1 },
})
