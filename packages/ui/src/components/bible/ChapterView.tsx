import { memo, useCallback, useEffect, useRef, type ReactElement } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View, type ListRenderItem } from 'react-native'
import type { Verse } from '@litabible/core'
import { useTheme } from '../../theme/ThemeProvider'
import { fonts, spacing } from '../../theme/tokens'

export interface ChapterViewProps {
  verses: readonly Verse[]
  /** Verse number → highlight colour (hex). */
  highlights?: Readonly<Record<number, string>>
  selected?: ReadonlySet<number>
  onToggleVerse?: (verse: number) => void
  /** Multiplier applied to the 18 pt reading size (0.8 – 1.6). */
  fontScale?: number
  /** Scroll to this verse once the text is displayed (search result, shared link). */
  focusVerse?: number
  header?: ReactElement | null
  footer?: ReactElement | null
  bottomInset?: number
}

const BASE_SIZE = 18

/**
 * Chapter text as a virtualized list of tappable verses (Psalm 119 has 176):
 * tap to select, selected verses can then be highlighted / copied / shared.
 */
export function ChapterView({
  verses,
  highlights = {},
  selected,
  onToggleVerse,
  fontScale = 1,
  focusVerse,
  header,
  footer,
  bottomInset = 0,
}: ChapterViewProps) {
  const { colors, scheme } = useTheme()
  const listRef = useRef<FlatList<Verse>>(null)
  const size = Math.round(BASE_SIZE * fontScale)

  useEffect(() => {
    if (!focusVerse) return
    const index = verses.findIndex((v) => v.verse === focusVerse)
    if (index < 0) return
    const id = setTimeout(() => {
      listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.2 })
    }, 250)
    return () => clearTimeout(id)
  }, [focusVerse, verses])

  const renderItem = useCallback<ListRenderItem<Verse>>(
    ({ item }) => (
      <VerseRow
        verse={item}
        size={size}
        highlight={highlights[item.verse]}
        isSelected={selected?.has(item.verse) ?? false}
        isFocused={focusVerse === item.verse}
        onPress={onToggleVerse}
        textColor={colors.text}
        numberColor={colors.verseNumber}
        selectionColor={colors.selection}
        highlightAlpha={scheme === 'dark' ? '55' : '66'}
      />
    ),
    [size, highlights, selected, focusVerse, onToggleVerse, colors, scheme],
  )

  return (
    <FlatList
      ref={listRef}
      data={verses}
      keyExtractor={(v) => String(v.verse)}
      renderItem={renderItem}
      extraData={[highlights, selected, size, focusVerse]}
      ListHeaderComponent={header ?? undefined}
      ListFooterComponent={footer ?? undefined}
      contentContainerStyle={[styles.content, { paddingBottom: spacing.xxl + bottomInset }]}
      initialNumToRender={24}
      windowSize={11}
      removeClippedSubviews
      onScrollToIndexFailed={({ index, averageItemLength }) => {
        listRef.current?.scrollToOffset({ offset: index * averageItemLength, animated: true })
      }}
    />
  )
}

interface VerseRowProps {
  verse: Verse
  size: number
  highlight?: string
  isSelected: boolean
  isFocused: boolean
  onPress?: (verse: number) => void
  textColor: string
  numberColor: string
  selectionColor: string
  highlightAlpha: string
}

const VerseRow = memo(function VerseRow({
  verse,
  size,
  highlight,
  isSelected,
  isFocused,
  onPress,
  textColor,
  numberColor,
  selectionColor,
  highlightAlpha,
}: VerseRowProps) {
  const background = isSelected ? selectionColor : highlight ? `${highlight}${highlightAlpha}` : 'transparent'
  return (
    <Pressable
      onPress={onPress ? () => onPress(verse.verse) : undefined}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={{ selected: isSelected }}
      accessibilityLabel={`${verse.verse}. ${verse.text}`}
      style={[styles.verse, { backgroundColor: background }, isFocused && !isSelected && styles.focused]}
    >
      <Text
        style={[
          styles.text,
          {
            color: textColor,
            fontSize: size,
            lineHeight: Math.round(size * 1.6),
            textDecorationLine: isSelected ? 'underline' : 'none',
            textDecorationStyle: 'dotted',
          },
        ]}
        selectable={false}
      >
        <Text style={[styles.number, { color: numberColor, fontSize: Math.round(size * 0.65) }]}>
          {verse.verse}
          {'  '}
        </Text>
        {verse.text}
      </Text>
    </Pressable>
  )
})

export function ChapterHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  const { colors } = useTheme()
  return (
    <View style={styles.heading}>
      <Text style={[styles.headingTitle, { color: colors.text }]} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? <Text style={[styles.headingSubtitle, { color: colors.textMuted }]}>{subtitle}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  verse: { paddingVertical: 3, paddingHorizontal: 6, borderRadius: 4, marginHorizontal: -6 },
  focused: { borderLeftWidth: 3, borderLeftColor: '#f5c518' },
  text: { fontFamily: fonts.regular },
  number: { fontFamily: fonts.bold },
  heading: { paddingVertical: spacing.lg, alignItems: 'center', gap: 2 },
  headingTitle: { fontFamily: fonts.bold, fontSize: 26 },
  headingSubtitle: { fontFamily: fonts.semibold, fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.6 },
})
