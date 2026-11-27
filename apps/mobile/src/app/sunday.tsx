import { Image, Linking, ScrollView, StyleSheet } from 'react-native'
import { LITABIBLE_LINKS } from '@litabible/core'
import { AppText, Button, Card, spacing, useT, useTheme } from '@litabible/ui'

/** Website "RDV du dimanche": poster + Google Meet link. */
export default function SundayScreen() {
  const { t } = useT()
  const { colors } = useTheme()
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <AppText variant="heading" color={colors.brand} style={styles.center}>
        {t('rdv.title')}
      </AppText>
      <AppText muted style={styles.center}>
        {t('rdv.intro')}
      </AppText>
      <AppText variant="label" color={colors.brand} style={styles.center}>
        {t('rdv.time')}
      </AppText>
      <Card padded={false}>
        <Image
          source={require('../../assets/brand/rdv-dimanche.jpg')}
          style={styles.poster}
          resizeMode="contain"
          accessibilityLabel={t('rdv.card_title')}
        />
      </Card>
      <AppText variant="subheading">{t('rdv.card_title')}</AppText>
      <AppText muted>{t('rdv.card_desc')}</AppText>
      <Button icon="videocam" label={t('rdv.join_btn')} onPress={() => void Linking.openURL(LITABIBLE_LINKS.sundayMeet)} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  center: { textAlign: 'center' },
  poster: { width: '100%', aspectRatio: 1048 / 739 },
})
