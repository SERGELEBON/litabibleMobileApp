import { Pressable, StyleSheet } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { AppText, fonts, radius, useT } from '@litabible/ui'

/**
 * Always-visible language switch (globe + current code), shown in every
 * header — mirrors the yellow EN | FR | ES selector of the website header.
 */
export function LanguageButton() {
  const { t, locale } = useT()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t('language.button')} (${locale.toUpperCase()})`}
      onPress={() => router.push('/language')}
      hitSlop={6}
      style={({ pressed }) => [styles.pill, { opacity: pressed ? 0.8 : 1 }]}
    >
      <Ionicons name="globe-outline" size={16} color="#1a1a1a" />
      <AppText color="#1a1a1a" style={styles.code}>
        {locale.toUpperCase()}
      </AppText>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 34,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    backgroundColor: '#f5c518',
  },
  code: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18 },
})
