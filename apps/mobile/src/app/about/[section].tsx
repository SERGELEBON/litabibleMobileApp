import { ScrollView, StyleSheet, View } from 'react-native'
import { Stack, useLocalSearchParams } from 'expo-router'
import { AppText, Card, MessageState, getSection, spacing, useT, useTheme } from '@litabible/ui'

/** Website "À propos" sub-pages (missions, organisation, FAQ, terms…). */
export default function AboutScreen() {
  const { section } = useLocalSearchParams<{ section: string }>()
  const { t, locale } = useT()
  const { colors } = useTheme()
  const content = getSection(section ?? '', locale)

  if (!content) return <MessageState title={t('apropos.not_found')} />

  return (
    <>
      <Stack.Screen options={{ title: content.title }} />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="heading" color={colors.brand} accessibilityRole="header">
          {content.title}
        </AppText>
        {content.intro ? <AppText muted>{content.intro}</AppText> : null}
        {content.paragraphs?.map((p, i) => (
          <AppText key={i} style={styles.paragraph}>
            {p}
          </AppText>
        ))}
        {content.items?.map((item, i) => (
          <Card key={i}>
            <View style={styles.faq}>
              <AppText variant="subheading">{item.q}</AppText>
              <AppText>{item.a}</AppText>
            </View>
          </Card>
        ))}
      </ScrollView>
    </>
  )
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg },
  paragraph: { lineHeight: 26 },
  faq: { gap: spacing.sm },
})
