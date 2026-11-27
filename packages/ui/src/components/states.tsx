import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../theme/ThemeProvider'
import { spacing } from '../theme/tokens'
import { useT } from '../i18n/I18nProvider'
import { AppText, Button, type IconName } from './primitives'

export function LoadingState({ label }: { label?: string }) {
  const { colors } = useTheme()
  const { t } = useT()
  return (
    <View style={styles.center} accessibilityRole="progressbar" accessibilityLabel={label ?? t('state.loading')}>
      <ActivityIndicator size="large" color={colors.brand} />
      <AppText muted variant="caption">
        {label ?? t('state.loading')}
      </AppText>
    </View>
  )
}

export function MessageState({
  icon = 'alert-circle-outline',
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon?: IconName
  title: string
  description?: string
  actionLabel?: string
  onAction?: () => void
}) {
  const { colors } = useTheme()
  return (
    <View style={styles.center} accessibilityLiveRegion="polite">
      <Ionicons name={icon} size={44} color={colors.textMuted} />
      <AppText variant="subheading" style={styles.text}>
        {title}
      </AppText>
      {description ? (
        <AppText muted style={styles.text}>
          {description}
        </AppText>
      ) : null}
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} compact icon="refresh" /> : null}
    </View>
  )
}

export function ErrorState({ onRetry, title, description }: { onRetry?: () => void; title?: string; description?: string }) {
  const { t } = useT()
  return (
    <MessageState
      icon="cloud-offline-outline"
      title={title ?? t('state.error_title')}
      description={description ?? t('state.error_desc')}
      actionLabel={onRetry ? t('state.retry') : undefined}
      onAction={onRetry}
    />
  )
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl, gap: spacing.md, minHeight: 240 },
  text: { textAlign: 'center' },
})
