import { useMemo, useState } from 'react'
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { MIN_SEARCH_LENGTH, SEARCH_UNSUPPORTED, formatReference, parseReference, type SearchResult } from '@litabible/core'
import { useBibleSearch } from '@litabible/hooks'
import {
  AppText,
  Button,
  ErrorState,
  LoadingState,
  MessageState,
  fonts,
  radius,
  spacing,
  useT,
  useTheme,
} from '@litabible/ui'
import { usePreferences } from '@/store/preferences'

/**
 * Same behaviour as the website search bar: a typed reference ("Jean 3:16")
 * jumps straight to the passage, any other text runs a full-text search.
 */
export default function SearchModal() {
  const { t, locale } = useT()
  const { colors } = useTheme()
  const versionId = usePreferences((s) => s.versionId)
  const openChapter = usePreferences((s) => s.openChapter)
  const [query, setQuery] = useState('')

  const reference = useMemo(() => parseReference(query), [query])
  const search = useBibleSearch(reference ? '' : query, versionId)

  const openReference = () => {
    if (!reference) return
    openChapter({ bookId: reference.bookId, chapter: reference.chapter }, reference.verseStart)
    router.dismissTo('/')
  }

  const openResult = (result: SearchResult) => {
    const ref = parseReference(result.reference)
    if (!ref) return
    openChapter({ bookId: ref.bookId, chapter: ref.chapter }, ref.verseStart)
    router.dismissTo('/')
  }

  const trimmed = query.trim()
  let content: React.ReactNode = null
  if (reference) {
    const label = formatReference(
      locale,
      reference.bookId,
      reference.chapter,
      reference.verseStart ? range(reference.verseStart, reference.verseEnd ?? reference.verseStart) : undefined,
    )
    content = (
      <View style={styles.padded}>
        <Button label={t('reader.go_to', { ref: label })} icon="arrow-forward" onPress={openReference} />
      </View>
    )
  } else if (trimmed.length > 0 && trimmed.length < MIN_SEARCH_LENGTH) {
    content = <MessageState icon="search" title={t('bible.search_too_short_title')} description={t('bible.search_too_short_desc')} />
  } else if (trimmed.length >= MIN_SEARCH_LENGTH) {
    if (search.isDebouncing || search.isPending) content = <LoadingState label={t('bible.searching')} />
    else if (search.isError) content = <ErrorState onRetry={() => void search.refetch()} />
    else if (search.data.error === SEARCH_UNSUPPORTED)
      content = <MessageState icon="search" title={t('reader.search_unsupported_title')} description={t('reader.search_unsupported_desc')} />
    else if (search.data.results.length === 0)
      content = <MessageState icon="search" title={t('bible.no_results')} description={t('bible.no_results_desc')} />
    else
      content = (
        <FlatList
          data={search.data.results}
          keyExtractor={(r, i) => `${r.reference}-${i}`}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <AppText variant="label" muted style={styles.padded}>
              {t('bible.search_results_for', { n: search.data.results.length, query: search.debouncedQuery })}
            </AppText>
          }
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => openResult(item)}
              style={({ pressed }) => [styles.result, { backgroundColor: pressed ? colors.surfaceMuted : colors.surface, borderColor: colors.border }]}
            >
              <AppText style={{ fontFamily: fonts.bold }} color={colors.brand}>
                {localizeReference(item.reference, locale)}
              </AppText>
              <AppText numberOfLines={4}>{item.text}</AppText>
            </Pressable>
          )}
        />
      )
  } else {
    content = <MessageState icon="book-outline" title={t('bible.title')} description={t('reader.search_hint')} />
  }

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <View style={[styles.inputRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Ionicons name="search" size={20} color={colors.textMuted} />
        <TextInput
          autoFocus
          value={query}
          onChangeText={setQuery}
          placeholder={t('bible.search_ph')}
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
          onSubmitEditing={reference ? openReference : undefined}
          style={[styles.input, { color: colors.text }]}
          autoCorrect={false}
          accessibilityLabel={t('reader.search')}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel={t('common.close')} hitSlop={8}>
            <Ionicons name="close-circle" size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      <View style={styles.flex}>{content}</View>
    </View>
  )
}

function range(a: number, b: number): number[] {
  return Array.from({ length: b - a + 1 }, (_, i) => a + i)
}

/** Search results come back in English ("John 3:16"); show them in the UI language. */
function localizeReference(ref: string, locale: 'en' | 'fr' | 'es'): string {
  const parsed = parseReference(ref)
  if (!parsed) return ref
  return formatReference(
    locale,
    parsed.bookId,
    parsed.chapter,
    parsed.verseStart ? range(parsed.verseStart, parsed.verseEnd ?? parsed.verseStart) : undefined,
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  padded: { padding: spacing.lg },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    margin: spacing.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderRadius: radius.sm,
  },
  input: { flex: 1, minHeight: 48, fontFamily: fonts.regular, fontSize: 16 },
  result: { marginHorizontal: spacing.md, marginBottom: spacing.sm, padding: spacing.md, gap: 4, borderWidth: 1, borderRadius: radius.sm },
})
