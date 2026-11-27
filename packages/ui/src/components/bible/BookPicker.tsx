import { memo, useCallback, useMemo, useState } from 'react'
import { FlatList, Pressable, StyleSheet, View, type ListRenderItem } from 'react-native'
import { NEW_TESTAMENT, OLD_TESTAMENT, getBook, type CanonBook } from '@litabible/core'
import { useTheme } from '../../theme/ThemeProvider'
import { fonts, radius, spacing } from '../../theme/tokens'
import { useT } from '../../i18n/I18nProvider'
import { AppText, IconButton, SegmentedControl } from '../primitives'

export interface BookPickerProps {
  currentBookId: number
  currentChapter: number
  onSelect: (bookId: number, chapter: number) => void
  /** Greys out the Old Testament for NT-only versions. */
  ntOnly?: boolean
}

/**
 * Two-step picker like the website: book list (Old / New Testament tabs,
 * "Genesis (50 ch.)") then a grid of chapter numbers.
 */
export function BookPicker({ currentBookId, currentChapter, onSelect, ntOnly }: BookPickerProps) {
  const { t, locale } = useT()
  const { colors } = useTheme()
  const [testament, setTestament] = useState<'OT' | 'NT'>(currentBookId >= 40 || ntOnly ? 'NT' : 'OT')
  const [bookId, setBookId] = useState<number | null>(null)
  const books = testament === 'OT' ? OLD_TESTAMENT : NEW_TESTAMENT

  const renderBook = useCallback<ListRenderItem<CanonBook>>(
    ({ item }) => (
      <BookRow
        book={item}
        name={item.names[locale]}
        chaptersLabel={`${item.chapters} ${t('bible.chapters_label')}`}
        selected={item.id === currentBookId}
        disabled={!!ntOnly && item.testament === 'OT'}
        onPress={setBookId}
      />
    ),
    [locale, t, currentBookId, ntOnly],
  )

  if (bookId !== null) {
    const book = getBook(bookId)!
    return (
      <View style={styles.flex}>
        <View style={[styles.chapterHeader, { borderColor: colors.border }]}>
          <IconButton icon="arrow-back" onPress={() => setBookId(null)} accessibilityLabel={t('bible.back_list')} />
          <AppText variant="subheading" style={styles.flex} numberOfLines={1}>
            {book.names[locale]}
          </AppText>
        </View>
        <ChapterGrid
          count={book.chapters}
          current={book.id === currentBookId ? currentChapter : undefined}
          onSelect={(chapter) => onSelect(book.id, chapter)}
        />
      </View>
    )
  }

  return (
    <View style={styles.flex}>
      <View style={styles.tabs}>
        <SegmentedControl
          value={testament}
          onChange={setTestament}
          options={[
            { value: 'OT', label: t('bible.at') },
            { value: 'NT', label: t('bible.nt') },
          ]}
        />
      </View>
      <FlatList
        data={books}
        keyExtractor={(b) => String(b.id)}
        renderItem={renderBook}
        initialNumToRender={20}
        ItemSeparatorComponent={() => <View style={[styles.separator, { backgroundColor: colors.border }]} />}
      />
    </View>
  )
}

const BookRow = memo(function BookRow({
  book,
  name,
  chaptersLabel,
  selected,
  disabled,
  onPress,
}: {
  book: CanonBook
  name: string
  chaptersLabel: string
  selected: boolean
  disabled: boolean
  onPress: (id: number) => void
}) {
  const { colors } = useTheme()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={() => onPress(book.id)}
      style={({ pressed }) => [
        styles.bookRow,
        { backgroundColor: pressed ? colors.surfaceMuted : selected ? colors.selection : colors.surface, opacity: disabled ? 0.4 : 1 },
      ]}
    >
      <AppText style={[styles.flex, selected && { fontFamily: fonts.bold, color: colors.brand }]}>{name}</AppText>
      <AppText variant="caption" muted>
        {chaptersLabel}
      </AppText>
    </Pressable>
  )
})

export function ChapterGrid({
  count,
  current,
  onSelect,
}: {
  count: number
  current?: number
  onSelect: (chapter: number) => void
}) {
  const { colors } = useTheme()
  const chapters = useMemo(() => Array.from({ length: count }, (_, i) => i + 1), [count])
  return (
    <FlatList
      data={chapters}
      numColumns={5}
      keyExtractor={(n) => String(n)}
      contentContainerStyle={styles.grid}
      columnWrapperStyle={styles.gridRow}
      renderItem={({ item }) => {
        const active = item === current
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(item)}
            style={({ pressed }) => [
              styles.cell,
              {
                backgroundColor: active ? colors.brand : pressed ? colors.surfaceMuted : colors.surface,
                borderColor: active ? colors.brand : colors.border,
              },
            ]}
          >
            <AppText style={{ fontFamily: fonts.semibold }} color={active ? colors.onBrand : colors.text}>
              {item}
            </AppText>
          </Pressable>
        )
      }}
    />
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabs: { padding: spacing.md },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: spacing.lg },
  bookRow: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: spacing.lg, gap: spacing.md },
  chapterHeader: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, paddingRight: spacing.lg },
  grid: { padding: spacing.md, gap: spacing.sm },
  gridRow: { gap: spacing.sm },
  cell: {
    flex: 1,
    maxWidth: '19%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radius.sm,
  },
})
