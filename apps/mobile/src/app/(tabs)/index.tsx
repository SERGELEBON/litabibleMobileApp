import { useCallback, useEffect, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import * as Clipboard from 'expo-clipboard'
import * as Haptics from 'expo-haptics'
import {
  LITABIBLE_LINKS,
  bookName,
  formatReference,
  getAdjacentChapter,
  isContentUnavailable,
  verseKey,
} from '@litabible/core'
import { useChapter, usePrefetchAdjacentChapters, useVersions } from '@litabible/hooks'
import {
  AudioPlayerBar,
  Button,
  ChapterHeading,
  ChapterView,
  ErrorState,
  IconButton,
  LoadingState,
  MessageState,
  AppText,
  Chip,
  VerseActionBar,
  spacing,
  useT,
  useTheme,
} from '@litabible/ui'
import { FONT_SCALES, usePreferences } from '@/store/preferences'
import { selectChapterHighlights, useHighlights } from '@/store/highlights'
import { ReaderTopBar } from '@/features/reader/ReaderTopBar'
import { useReaderAudio } from '@/features/reader/useReaderAudio'
import { useShareDraft } from '@/store/shareDraft'

const EMPTY_SELECTION: ReadonlySet<number> = new Set()

export default function BibleReaderScreen() {
  const { t, locale } = useT()
  const { colors } = useTheme()
  const position = usePreferences((s) => s.position)
  const versionId = usePreferences((s) => s.versionId)
  const fontScale = usePreferences((s) => s.fontScale)
  const focusVerse = usePreferences((s) => s.focusVerse)
  const openChapter = usePreferences((s) => s.openChapter)
  const setFontScale = usePreferences((s) => s.setFontScale)
  const colorScheme = usePreferences((s) => s.colorScheme)
  const setColorScheme = usePreferences((s) => s.setColorScheme)

  const versions = useVersions()
  const version = versions.data?.versions.find((v) => v.id === versionId)
  const request = useMemo(() => ({ versionId, ...position }), [versionId, position])
  const chapter = useChapter(request)
  const prefetch = usePrefetchAdjacentChapters()
  const audio = useReaderAudio(position, version)

  // Languages tab → "Listen": open the player once the chosen version is known.
  const pendingListen = usePreferences((s) => s.pendingListen)
  const consumePendingListen = usePreferences((s) => s.consumePendingListen)
  const { open: audioOpen, start: startAudio } = audio
  useEffect(() => {
    if (!pendingListen || !version) return
    consumePendingListen()
    if (!audioOpen) startAudio()
  }, [pendingListen, version, audioOpen, startAudio, consumePendingListen])

  // Selection belongs to one chapter of one version: changing either clears it
  // (derived from a key instead of resetting state in an effect).
  const chapterKey = `${versionId}:${position.bookId}:${position.chapter}`
  const [selection, setSelection] = useState<{ key: string; verses: ReadonlySet<number> }>({
    key: chapterKey,
    verses: new Set(),
  })
  const selected = useMemo(
    () => (selection.key === chapterKey ? selection.verses : EMPTY_SELECTION),
    [selection, chapterKey],
  )
  const [fontPanel, setFontPanel] = useState(false)

  useEffect(() => {
    if (chapter.isSuccess && !chapter.isPlaceholderData) prefetch(versionId, position)
  }, [chapter.isSuccess, chapter.isPlaceholderData, prefetch, versionId, position])

  const verses = useMemo(
    () => (chapter.isPlaceholderData ? [] : (chapter.data?.verses ?? [])),
    [chapter.isPlaceholderData, chapter.data],
  )
  const highlightColors = useHighlights((s) => s.colors)
  const setHighlight = useHighlights((s) => s.setColor)
  const removeHighlight = useHighlights((s) => s.remove)
  const chapterHighlights = useMemo(
    () =>
      selectChapterHighlights(
        highlightColors,
        versionId,
        position.bookId,
        position.chapter,
        verses.map((v) => v.verse),
      ),
    [highlightColors, versionId, position, verses],
  )

  const toggleVerse = useCallback(
    (n: number) => {
      void Haptics.selectionAsync().catch(() => undefined)
      setSelection((prev) => {
        const next = new Set(prev.key === chapterKey ? prev.verses : EMPTY_SELECTION)
        if (next.has(n)) next.delete(n)
        else next.add(n)
        return { key: chapterKey, verses: next }
      })
    },
    [chapterKey],
  )

  const selectedList = useMemo(() => [...selected].sort((a, b) => a - b), [selected])
  const selectionKeys = useMemo(
    () => selectedList.map((v) => verseKey(versionId, position.bookId, position.chapter, v)),
    [selectedList, versionId, position],
  )
  const selectionReference = formatReference(locale, position.bookId, position.chapter, selectedList)

  const selectedText = useMemo(
    () =>
      verses
        .filter((v) => selected.has(v.verse))
        .map((v) => (selectedList.length > 1 ? `${v.verse} ${v.text}` : v.text))
        .join(' '),
    [verses, selected, selectedList.length],
  )
  const buildShareText = useCallback(
    () => `« ${selectedText} »\n— ${selectionReference} (${versionId})\n${LITABIBLE_LINKS.website}`,
    [selectedText, selectionReference, versionId],
  )
  const setShareDraft = useShareDraft((s) => s.setDraft)

  const clearSelection = useCallback(() => setSelection({ key: chapterKey, verses: EMPTY_SELECTION }), [chapterKey])

  const goTo = (direction: 'previous' | 'next') => {
    const target = getAdjacentChapter(position, direction)
    if (target) openChapter(target)
  }

  const reference = `${bookName(position.bookId, locale)} ${position.chapter}`
  const canPrev = getAdjacentChapter(position, 'previous') !== null
  const canNext = getAdjacentChapter(position, 'next') !== null

  const footer = (
    <View>
      {version?.attribution ? (
        <AppText variant="caption" muted style={styles.attribution}>
          {version.name} · {version.attribution}
        </AppText>
      ) : null}
      <View style={styles.nav}>
      <Button
        variant="dark"
        compact
        icon="chevron-back"
        label={t('bible.prev_chapter')}
        onPress={() => goTo('previous')}
        disabled={!canPrev}
      />
      <Button
        variant="dark"
        compact
        iconRight="chevron-forward"
        label={t('bible.next_chapter')}
        onPress={() => goTo('next')}
        disabled={!canNext}
      />
      </View>
    </View>
  )

  let body: React.ReactNode
  if (chapter.isPending || (chapter.isPlaceholderData && chapter.isFetching)) {
    body = <LoadingState />
  } else if (chapter.isError) {
    if (isContentUnavailable(chapter.error) && chapter.error.reason === 'nt_only') {
      body = (
        <MessageState
          icon="book-outline"
          title={t('reader.nt_only_title')}
          description={t('reader.nt_only_desc')}
          actionLabel={t('reader.select_version')}
          onAction={() => router.push('/versions')}
        />
      )
    } else if (isContentUnavailable(chapter.error)) {
      body = (
        <ErrorState
          title={t('reader.unavailable_title')}
          description={t('reader.unavailable_desc')}
          onRetry={() => void chapter.refetch()}
        />
      )
    } else {
      body = <ErrorState onRetry={() => void chapter.refetch()} />
    }
  } else {
    body = (
      <ChapterView
        verses={verses}
        highlights={chapterHighlights}
        selected={selected}
        onToggleVerse={toggleVerse}
        fontScale={fontScale}
        focusVerse={focusVerse ?? undefined}
        header={<ChapterHeading title={reference} subtitle={version?.name ?? versionId} />}
        footer={footer}
        bottomInset={selected.size > 0 ? 220 : audio.open ? 80 : 0}
      />
    )
  }

  return (
    <View style={[styles.flex, { backgroundColor: colors.surface }]}>
      <ReaderTopBar
        reference={reference}
        versionLabel={versionId}
        busy={chapter.isFetching && !chapter.isPending}
        onPickBook={() => router.push('/books')}
        onPickVersion={() => router.push('/versions')}
        onSearch={() => router.push('/search')}
        onToggleFont={() => setFontPanel((v) => !v)}
        onListen={() => (audio.open ? audio.close() : audio.start())}
        listening={audio.open}
      />

      {fontPanel ? (
        <View style={[styles.fontPanel, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
          <View style={styles.panelRow}>
            <AppText variant="label" muted style={styles.flex}>
              {t('reader.font_size')}
            </AppText>
            <IconButton icon="close" onPress={() => setFontPanel(false)} accessibilityLabel={t('common.close')} />
          </View>
          <View style={styles.panelRow}>
            {FONT_SCALES.map((s) => (
              <Button
                key={s}
                compact
                label={`${Math.round(s * 100)}%`}
                variant={s === fontScale ? 'primary' : 'outline'}
                onPress={() => setFontScale(s)}
              />
            ))}
          </View>
          <AppText variant="label" muted>
            {t('more.theme')}
          </AppText>
          <View style={styles.panelRow}>
            {(['light', 'dark', 'system'] as const).map((mode) => (
              <Chip
                key={mode}
                icon={mode === 'light' ? 'sunny' : mode === 'dark' ? 'moon' : 'phone-portrait-outline'}
                label={t(`more.theme.${mode}`)}
                selected={colorScheme === mode}
                onPress={() => setColorScheme(mode)}
              />
            ))}
          </View>
        </View>
      ) : null}

      <View style={styles.flex}>{body}</View>

      {selected.size > 0 ? (
        <VerseActionBar
          reference={selectionReference}
          count={selected.size}
          onHighlight={(color) => {
            setHighlight(selectionKeys, color)
            clearSelection()
          }}
          onRemoveHighlight={() => {
            removeHighlight(selectionKeys)
            clearSelection()
          }}
          onCopy={async () => {
            await Clipboard.setStringAsync(buildShareText())
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined)
            clearSelection()
          }}
          onShare={() => {
            setShareDraft({
              text: selectedText,
              reference: selectionReference,
              versionId,
              versionName: version?.name ?? versionId,
            })
            clearSelection()
            router.push('/share-verse')
          }}
          onClear={clearSelection}
        />
      ) : audio.open ? (
        audio.noRecording || audio.unavailable ? (
          <View style={[styles.audioMissing, { backgroundColor: colors.brand }]}>
            <AppText color="#fff" variant="caption" style={styles.flex}>
              {audio.unavailable ? t('bible.audio_unavailable') : t('reader.audio_none')}
            </AppText>
            <Button compact variant="accent" label={t('reader.select_audio')} onPress={() => router.push('/audio-versions')} />
            <IconButton icon="close" color="#fff" onPress={audio.close} accessibilityLabel={t('common.close')} />
          </View>
        ) : (
          <AudioPlayerBar
            title={reference}
            subtitle={audio.recording ? `${audio.recording.name} — ${audio.recording.narrator}` : undefined}
            playing={audio.playing}
            loading={audio.loading}
            position={audio.position}
            duration={audio.duration}
            rate={audio.rate}
            onTogglePlay={audio.togglePlay}
            onSkip={audio.skip}
            onChangeRate={audio.cycleRate}
            onClose={audio.close}
            onPickRecording={() => router.push('/audio-versions')}
          />
        )
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  attribution: { textAlign: 'center', paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  flex: { flex: 1 },
  nav: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.xl, gap: spacing.md },
  fontPanel: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  panelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap' },
  audioMissing: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingLeft: spacing.lg, paddingVertical: spacing.sm },
})
