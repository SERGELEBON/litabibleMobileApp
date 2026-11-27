import { useCallback, useState } from 'react'
import { FlatList, Linking, RefreshControl, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { LITABIBLE_LINKS, videoWatchUrl, type Film, type Video } from '@litabible/core'
import { useFilms, useVideos } from '@litabible/hooks'
import {
  AppText,
  Button,
  ErrorState,
  FilmCard,
  LoadingState,
  MessageState,
  SegmentedControl,
  VideoCard,
  spacing,
  useT,
  useTheme,
} from '@litabible/ui'

type Section = 'films' | 'channel'

/**
 * Website "Vidéos & podcasts" + Bible films:
 *  - "Bible films": Jesus Film Project catalogue (Arclight API, free) in the UI language
 *  - "LitaBible channel": latest videos of the LitaBible YouTube channel (/api/youtube)
 */
export default function VideosScreen() {
  const { t } = useT()
  const [section, setSection] = useState<Section>('films')
  return (
    <View style={styles.flex}>
      <View style={styles.tabs}>
        <SegmentedControl
          value={section}
          onChange={setSection}
          options={[
            { value: 'films', label: t('films.tab_films') },
            { value: 'channel', label: t('films.tab_channel') },
          ]}
        />
      </View>
      {section === 'films' ? <FilmsList /> : <ChannelVideos />}
    </View>
  )
}

function FilmsList() {
  const { t, locale } = useT()
  const { colors } = useTheme()
  const films = useFilms(locale)
  const open = useCallback((film: Film) => router.push({ pathname: '/film/[id]', params: { id: film.mediaComponentId } }), [])

  if (films.isPending) return <LoadingState />
  if (films.isError) return <ErrorState onRetry={() => void films.refetch()} />
  if (films.data.length === 0) return <MessageState icon="film-outline" title={t('films.none')} />

  return (
    <FlatList
      data={films.data}
      keyExtractor={(f) => f.mediaComponentId}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={films.isRefetching} onRefresh={() => void films.refetch()} tintColor={colors.brand} colors={[colors.brand]} />
      }
      ListHeaderComponent={<AppText muted style={styles.header}>{t('films.intro')}</AppText>}
      renderItem={({ item }) => <FilmCard film={item} onPress={open} />}
      ItemSeparatorComponent={() => <View style={{ height: spacing.lg }} />}
      ListFooterComponent={
        <AppText variant="caption" muted style={styles.credit}>
          {t('films.credit')}
        </AppText>
      }
      initialNumToRender={6}
      windowSize={7}
    />
  )
}

function ChannelVideos() {
  const { t } = useT()
  const { colors } = useTheme()
  const videos = useVideos()
  // Opens the YouTube app when installed, the browser otherwise.
  const open = useCallback((video: Video) => void Linking.openURL(videoWatchUrl(video.id)), [])

  if (videos.isPending) return <LoadingState />
  if (videos.isError) return <ErrorState onRetry={() => void videos.refetch()} />

  return (
    <FlatList
      data={videos.data.videos}
      keyExtractor={(v) => v.id}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={videos.isRefetching} onRefresh={() => void videos.refetch()} tintColor={colors.brand} colors={[colors.brand]} />
      }
      ListHeaderComponent={
        <View style={styles.header}>
          <AppText muted>{t('videos.intro')}</AppText>
          {videos.data.source && videos.data.source !== 'rss' ? (
            <AppText variant="caption" muted>
              {t('videos.offline')}
            </AppText>
          ) : null}
        </View>
      }
      renderItem={({ item }) => <VideoCard video={item} onPress={open} />}
      ItemSeparatorComponent={() => <View style={{ height: spacing.lg }} />}
      ListFooterComponent={
        <Button
          variant="dark"
          icon="logo-youtube"
          label={t('videos.channel')}
          onPress={() => void Linking.openURL(videos.data.channelUrl || LITABIBLE_LINKS.youtube)}
          style={styles.footer}
        />
      }
    />
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabs: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  content: { padding: spacing.lg },
  header: { gap: spacing.xs, marginBottom: spacing.lg },
  footer: { marginTop: spacing.xl },
  credit: { textAlign: 'center', marginTop: spacing.xl },
})
