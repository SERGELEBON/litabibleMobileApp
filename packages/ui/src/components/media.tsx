import { memo } from 'react'
import { Image, Pressable, StyleSheet, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { videoThumbnailUrl, type Video } from '@litabible/core'
import { useTheme } from '../theme/ThemeProvider'
import { radius, spacing } from '../theme/tokens'
import { useT } from '../i18n/I18nProvider'
import { AppText } from './primitives'

export const VideoCard = memo(function VideoCard({ video, onPress }: { video: Video; onPress: (video: Video) => void }) {
  const { colors } = useTheme()
  const { locale } = useT()
  const date = video.published ? formatDate(video.published, locale) : undefined
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={video.title}
      onPress={() => onPress(video)}
      style={({ pressed }) => [styles.card, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
    >
      <View>
        <Image source={{ uri: videoThumbnailUrl(video.id) }} style={styles.thumb} resizeMode="cover" accessibilityIgnoresInvertColors />
        <View style={styles.play}>
          <Ionicons name="logo-youtube" size={42} color="#ff0000" />
        </View>
      </View>
      <View style={styles.body}>
        <AppText variant="subheading" numberOfLines={2}>
          {video.title}
        </AppText>
        {date ? (
          <AppText variant="caption" muted>
            {date}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  )
})

function formatDate(iso: string, locale: string): string | undefined {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return undefined
  try {
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(d)
  } catch {
    return d.toDateString()
  }
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.sm, overflow: 'hidden' },
  thumb: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000' },
  play: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  body: { padding: spacing.md, gap: 4 },
})
