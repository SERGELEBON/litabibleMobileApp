import { useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, FlatList, Image, StyleSheet, View, useWindowDimensions } from 'react-native'
import { Stack, router, useLocalSearchParams } from 'expo-router'
import { useVideoPlayer, VideoView } from 'expo-video'
import { bookName, filmImage, formatDuration, osisToBookId, type BibleCitation, type Film } from '@litabible/core'
import { useFilm, useFilmEpisodes, useFilmStream } from '@litabible/hooks'
import { AppText, Chip, EpisodeRow, ErrorState, LoadingState, MessageState, spacing, useT } from '@litabible/ui'
import { usePreferences } from '@/store/preferences'

/**
 * Film / series page: player on top, episodes below (series), Bible
 * passages linked to the film ("Read in the Bible" opens the reader).
 */
export default function FilmScreen() {
  const { id, lang } = useLocalSearchParams<{ id: string; lang?: string }>()
  // Audio language: a local language chosen in the Languages tab, else the UI language.
  const languageId = lang && Number.isFinite(Number(lang)) ? Number(lang) : undefined
  const { t, locale } = useT()
  const film = useFilm(id, locale)
  const hasEpisodes = (film.data?.containsCount ?? 0) > 0
  const episodes = useFilmEpisodes(id, locale, { enabled: hasEpisodes, languageId })
  const [selectedId, setSelectedId] = useState<string>()

  // Series: start with the first episode; single film: play the film itself.
  const playingId = selectedId ?? (hasEpisodes ? episodes.data?.[0]?.mediaComponentId : film.data?.mediaComponentId)
  const playing: Film | undefined = useMemo(
    () => episodes.data?.find((e) => e.mediaComponentId === playingId) ?? film.data,
    [episodes.data, playingId, film.data],
  )

  if (film.isPending) return <LoadingState />
  if (film.isError) return <ErrorState onRetry={() => void film.refetch()} />

  const header = (
    <View style={styles.headerBlock}>
      <Player filmId={playingId} languageId={languageId} poster={playing ? filmImage(playing, 'still') : undefined} />
      <View style={styles.info}>
        <AppText variant="heading">{playing?.title ?? film.data.title}</AppText>
        {playing && playing.mediaComponentId !== film.data.mediaComponentId ? (
          <AppText variant="label" muted>
            {film.data.title}
          </AppText>
        ) : null}
        {playing?.lengthInMilliseconds ? (
          <AppText variant="caption" muted>
            {formatDuration(playing.lengthInMilliseconds)}
          </AppText>
        ) : null}
        <Citations citations={playing?.bibleCitations?.length ? playing.bibleCitations : film.data.bibleCitations} />
        {(playing?.longDescription || film.data.longDescription) ? (
          <AppText muted numberOfLines={8}>
            {playing?.longDescription || film.data.longDescription}
          </AppText>
        ) : null}
      </View>
      {hasEpisodes ? (
        <AppText variant="label" muted style={styles.episodesTitle}>
          {t('films.episodes_title')} · {episodes.data?.length ?? film.data.containsCount}
        </AppText>
      ) : null}
    </View>
  )

  return (
    <>
      <Stack.Screen options={{ title: film.data.title }} />
      <FlatList
        data={hasEpisodes ? (episodes.data ?? []) : []}
        keyExtractor={(e) => e.mediaComponentId}
        ListHeaderComponent={header}
        renderItem={({ item, index }) => (
          <EpisodeRow film={item} index={index} active={item.mediaComponentId === playingId} onPress={(e) => setSelectedId(e.mediaComponentId)} />
        )}
        ListEmptyComponent={hasEpisodes && episodes.isPending ? <LoadingState /> : undefined}
        ListFooterComponent={
          <AppText variant="caption" muted style={styles.credit}>
            {t('films.credit')}
          </AppText>
        }
        initialNumToRender={12}
      />
    </>
  )
}

function Player({ filmId, languageId, poster }: { filmId?: string; languageId?: number; poster?: string }) {
  const { t, locale } = useT()
  const { width } = useWindowDimensions()
  const stream = useFilmStream(filmId, locale, languageId)
  const player = useVideoPlayer(null, (p) => {
    p.staysActiveInBackground = false
  })
  const source = stream.data?.hls ?? stream.data?.mp4

  useEffect(() => {
    if (!source) return
    void player.replaceAsync({ uri: source, metadata: { title: 'LitaBible' } })
  }, [source, player])

  const height = Math.round((width * 9) / 16)
  if (stream.isError) {
    return (
      <View style={[styles.player, { height }]}>
        <MessageState icon="film-outline" title={t('films.unavailable')} />
      </View>
    )
  }
  return (
    <View style={[styles.player, { height }]}>
      {source ? (
        <VideoView style={StyleSheet.absoluteFill} player={player} nativeControls fullscreenOptions={{ enable: true }} allowsPictureInPicture contentFit="contain" />
      ) : (
        <>
          {poster ? <Image source={{ uri: poster }} style={StyleSheet.absoluteFill} resizeMode="cover" /> : null}
          <ActivityIndicator color="#fff" size="large" />
        </>
      )}
    </View>
  )
}

function Citations({ citations }: { citations: readonly BibleCitation[] }) {
  const { t, locale } = useT()
  const openChapter = usePreferences((s) => s.openChapter)
  const refs = citations
    .map((c) => ({ c, bookId: osisToBookId(c.osisBibleBook) }))
    .filter((r): r is { c: BibleCitation; bookId: number } => r.bookId !== undefined && !!r.c.chapterStart)
    .slice(0, 6)
  if (refs.length === 0) return null
  return (
    <View style={styles.citations}>
      <AppText variant="label" muted>
        {t('films.read_passage')}
      </AppText>
      <View style={styles.chips}>
        {refs.map(({ c, bookId }, i) => {
          const label = `${bookName(bookId, locale)} ${c.chapterStart}${c.verseStart ? `:${c.verseStart}${c.verseEnd ? `-${c.verseEnd}` : ''}` : ''}`
          return (
            <Chip
              key={`${label}-${i}`}
              icon="book-outline"
              label={label}
              onPress={() => {
                openChapter({ bookId, chapter: c.chapterStart! }, c.verseStart ?? undefined)
                router.navigate('/')
              }}
            />
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  headerBlock: { gap: spacing.md },
  player: { width: '100%', backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  info: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  citations: { gap: spacing.xs, marginTop: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  episodesTitle: { paddingHorizontal: spacing.lg, marginTop: spacing.sm },
  credit: { textAlign: 'center', padding: spacing.xl },
})
