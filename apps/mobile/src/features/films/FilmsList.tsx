import { useCallback } from 'react'
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import type { Film } from '@litabible/core'
import { useFilms } from '@litabible/hooks'
import { AppText, ErrorState, FilmCard, LoadingState, MessageState, spacing, useT, useTheme } from '@litabible/ui'

/**
 * Jesus Film Project catalogue in one audio language: the UI language by
 * default, or `languageId` (Arclight id of a local language). Opening a film
 * keeps that audio language.
 */
export function FilmsList({ languageId, intro }: { languageId?: number; intro: string }) {
  const { t, locale } = useT()
  const { colors } = useTheme()
  const films = useFilms(locale, languageId)
  const open = useCallback(
    (film: Film) =>
      router.push({
        pathname: '/film/[id]',
        params: languageId ? { id: film.mediaComponentId, lang: String(languageId) } : { id: film.mediaComponentId },
      }),
    [languageId],
  )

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
      ListHeaderComponent={<AppText muted style={styles.header}>{intro}</AppText>}
      renderItem={({ item }) => <FilmCard film={item} onPress={open} />}
      ItemSeparatorComponent={Separator}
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

function Separator() {
  return <View style={styles.separator} />
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg },
  header: { marginBottom: spacing.lg },
  separator: { height: spacing.lg },
  credit: { textAlign: 'center', marginTop: spacing.xl },
})
