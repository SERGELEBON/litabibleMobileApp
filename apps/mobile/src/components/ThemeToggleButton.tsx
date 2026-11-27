import { Pressable, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { radius, useT, useTheme } from '@litabible/ui'
import { usePreferences } from '@/store/preferences'

/** One-tap light ↔ night switch, visible in every header next to the language button. */
export function ThemeToggleButton() {
  const { scheme } = useTheme()
  const { t } = useT()
  const setColorScheme = usePreferences((s) => s.setColorScheme)
  const isDark = scheme === 'dark'
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: isDark }}
      accessibilityLabel={isDark ? t('theme.toggle_light') : t('theme.toggle_dark')}
      onPress={() => setColorScheme(isDark ? 'light' : 'dark')}
      hitSlop={6}
      style={({ pressed }) => [styles.button, { opacity: pressed ? 0.7 : 1 }]}
    >
      <Ionicons name={isDark ? 'sunny' : 'moon'} size={18} color="#ffffff" />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
})
