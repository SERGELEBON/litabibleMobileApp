import { memo } from 'react'
import { Image, Pressable, StyleSheet, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { filmImage, formatDuration, type Film } from '@litabible/core'
import { useTheme } from '../theme/ThemeProvider'
import { fonts, radius, spacing } from '../theme/tokens'
import { useT } from '../i18n/I18nProvider'
import { AppText } from './primitives'

/** Poster card of a Bible film / series (Jesus Film Project artwork). */
export const FilmCard = memo(function FilmCard({ film, onPress }: { film: Film; onPress: (film: Film) => void }) {
  const { colors } = useTheme()
  const { t } = useT()
  const meta =
    film.containsCount > 0 ? t('films.episodes', { n: film.containsCount }) : formatDuration(film.lengthInMilliseconds)
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${film.title}. ${meta}`}
      onPress={() => onPress(film)}
      style={({ pressed }) => [styles.card, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
    >
      <Image source={{ uri: filmImage(film) }} style={styles.poster} resizeMode="cover" />
      <View style={styles.body}>
        <AppText variant="subheading" numberOfLines={2}>
          {film.title}
        </AppText>
        {film.shortDescription ? (
          <AppText variant="caption" muted numberOfLines={2}>
            {film.shortDescription}
          </AppText>
        ) : null}
        <View style={styles.metaRow}>
          <Ionicons name={film.containsCount > 0 ? 'albums-outline' : 'film-outline'} size={14} color={colors.brand} />
          <AppText variant="caption" color={colors.brand} style={{ fontFamily: fonts.semibold }}>
            {meta}
          </AppText>
        </View>
      </View>
    </Pressable>
  )
})

export const EpisodeRow = memo(function EpisodeRow({
  film,
  index,
  active,
  onPress,
}: {
  film: Film
  index: number
  active: boolean
  onPress: (film: Film) => void
}) {
  const { colors } = useTheme()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${index + 1}. ${film.title}`}
      onPress={() => onPress(film)}
      style={({ pressed }) => [
        styles.episode,
        { backgroundColor: active ? colors.selection : pressed ? colors.surfaceMuted : colors.surface, borderColor: colors.border },
      ]}
    >
      <View>
        <Image source={{ uri: filmImage(film, 'still') }} style={styles.thumb} resizeMode="cover" />
        {active ? (
          <View style={styles.playing}>
            <Ionicons name="volume-high" size={18} color="#fff" />
          </View>
        ) : null}
      </View>
      <View style={styles.flex}>
        <AppText numberOfLines={2} style={active ? { fontFamily: fonts.bold, color: colors.brand } : undefined}>
          {index + 1}. {film.title}
        </AppText>
        <AppText variant="caption" muted>
          {formatDuration(film.lengthInMilliseconds)}
        </AppText>
      </View>
    </Pressable>
  )
})

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.sm, overflow: 'hidden' },
  poster: { width: '100%', aspectRatio: 1280 / 600, backgroundColor: '#000' },
  body: { padding: spacing.md, gap: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  episode: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth },
  thumb: { width: 112, height: 63, borderRadius: radius.sm, backgroundColor: '#000' },
  playing: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(26,79,160,0.55)', borderRadius: radius.sm },
  flex: { flex: 1, gap: 2 },
})
