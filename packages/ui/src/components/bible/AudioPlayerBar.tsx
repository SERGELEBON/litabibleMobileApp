import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../../theme/ThemeProvider'
import { fonts, radius, spacing } from '../../theme/tokens'
import { useT } from '../../i18n/I18nProvider'
import { AppText, IconButton } from '../primitives'

export interface AudioPlayerBarProps {
  title: string
  subtitle?: string
  playing: boolean
  loading?: boolean
  /** Seconds. */
  position: number
  duration: number
  rate: number
  onTogglePlay: () => void
  onSkip: (seconds: number) => void
  onChangeRate: () => void
  onClose: () => void
  onPickRecording?: () => void
}

function fmt(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const s = Math.floor(seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/**
 * Presentational audio bar. Playback itself (expo-audio) lives in the app,
 * keeping this package free of native modules.
 */
export function AudioPlayerBar({
  title,
  subtitle,
  playing,
  loading,
  position,
  duration,
  rate,
  onTogglePlay,
  onSkip,
  onChangeRate,
  onClose,
  onPickRecording,
}: AudioPlayerBarProps) {
  const { colors } = useTheme()
  const { t } = useT()
  const progress = duration > 0 ? Math.min(1, position / duration) : 0
  return (
    <View style={[styles.bar, { backgroundColor: colors.brand }]}>
      <View style={[styles.track, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
        <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: colors.accent }]} />
      </View>
      <View style={styles.row}>
        <Pressable
          style={styles.info}
          onPress={onPickRecording}
          accessibilityRole={onPickRecording ? 'button' : 'text'}
          accessibilityLabel={`${title}${subtitle ? `, ${subtitle}` : ''}`}
        >
          <AppText variant="caption" color={colors.onBrand} numberOfLines={1} style={{ fontFamily: fonts.semibold }}>
            {title}
          </AppText>
          <AppText variant="caption" color={colors.onBrand} numberOfLines={1} style={styles.dim}>
            {subtitle ? `${subtitle} · ` : ''}
            {fmt(position)} / {fmt(duration)}
          </AppText>
        </Pressable>
        <IconButton icon="play-back" color={colors.onBrand} onPress={() => onSkip(-15)} accessibilityLabel={t('bible.audio_back15')} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={playing ? t('bible.audio_pause') : t('bible.audio_play')}
          onPress={onTogglePlay}
          style={[styles.play, { backgroundColor: colors.accent }]}
        >
          {loading ? (
            <ActivityIndicator color={colors.onAccent} />
          ) : (
            <Ionicons name={playing ? 'pause' : 'play'} size={24} color={colors.onAccent} />
          )}
        </Pressable>
        <IconButton icon="play-forward" color={colors.onBrand} onPress={() => onSkip(15)} accessibilityLabel={t('bible.audio_fwd15')} />
        <Pressable accessibilityRole="button" accessibilityLabel={t('bible.audio_speed')} onPress={onChangeRate} style={styles.rate}>
          <AppText variant="caption" color={colors.onBrand} style={{ fontFamily: fonts.bold }}>
            {rate}×
          </AppText>
        </Pressable>
        <IconButton icon="close" color={colors.onBrand} onPress={onClose} accessibilityLabel={t('common.close')} size={20} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { paddingBottom: spacing.xs },
  track: { height: 3, width: '100%' },
  fill: { height: 3 },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: spacing.lg, paddingRight: spacing.xs, paddingTop: spacing.xs },
  info: { flex: 1, minHeight: 44, justifyContent: 'center' },
  dim: { opacity: 0.8 },
  play: { width: 48, height: 48, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  rate: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
})
