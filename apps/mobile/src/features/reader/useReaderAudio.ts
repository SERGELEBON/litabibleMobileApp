import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio'
import { getAdjacentChapter, isContentUnavailable, type AudioBible, type BibleVersion, type ChapterRef } from '@litabible/core'
import { useAudioVersions, useChapterAudio } from '@litabible/hooks'
import { usePreferences } from '@/store/preferences'

const RATES = [1, 1.25, 1.5, 0.75] as const

/**
 * Pick the recording that matches the text version, then any recording in
 * the same language. Never silently fall back to another language: the
 * website API answers BSB (English) for unknown ids, which would surprise a
 * French reader.
 */
export function matchRecording(
  audios: readonly AudioBible[],
  version: Pick<BibleVersion, 'id' | 'language'> | undefined,
  preferredId: string | null,
): AudioBible | undefined {
  if (preferredId) {
    const preferred = audios.find((a) => a.id === preferredId)
    if (preferred && (!version || preferred.language === version.language)) return preferred
  }
  if (!version) return undefined
  return audios.find((a) => a.textVersionId === version.id) ?? audios.find((a) => a.language === version.language)
}

export function useReaderAudio(position: ChapterRef, version: BibleVersion | undefined) {
  const preferredAudioId = usePreferences((s) => s.audioId)
  const openChapter = usePreferences((s) => s.openChapter)
  const audios = useAudioVersions()
  const [open, setOpen] = useState(false)
  const [rateIndex, setRateIndex] = useState(0)
  const wantsToPlay = useRef(false)

  const recording = useMemo(
    () => matchRecording(audios.data ?? [], version, preferredAudioId),
    [audios.data, version, preferredAudioId],
  )

  const audio = useChapterAudio(
    recording ? { audioId: recording.id, bookId: position.bookId, chapter: position.chapter } : null,
    { enabled: open },
  )

  const player = useAudioPlayer(null)
  const status = useAudioPlayerStatus(player)
  const rate = RATES[rateIndex] ?? 1

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'doNotMix' }).catch(() => undefined)
  }, [])

  // Load the chapter recording whenever the chapter (signed URL) changes.
  const url = open ? audio.data?.url : undefined
  useEffect(() => {
    if (!url) return
    player.replace({ uri: url })
    player.setPlaybackRate(rate)
    if (wantsToPlay.current) player.play()
    // rate changes are applied separately below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, player])

  useEffect(() => {
    if (status.isLoaded) player.setPlaybackRate(rate)
  }, [rate, player, status.isLoaded])

  // Auto-advance to the next chapter at the end of a recording.
  // `didJustFinish` stays true until the next status event, so the advance must
  // happen once per end of recording: reacting to `position` here would chain
  // openChapter → new position → effect again → … (infinite update loop).
  const finished = status.didJustFinish
  const positionRef = useRef(position)
  const advancedForFinish = useRef(false)
  useEffect(() => {
    positionRef.current = position
  }, [position])
  useEffect(() => {
    if (!finished) {
      advancedForFinish.current = false
      return
    }
    if (!open || advancedForFinish.current) return
    advancedForFinish.current = true
    const next = getAdjacentChapter(positionRef.current, 'next')
    if (next) {
      wantsToPlay.current = true
      openChapter(next)
    }
  }, [finished, open, openChapter])

  // Stop playback when the screen unmounts the bar.
  useEffect(() => {
    if (!open) {
      wantsToPlay.current = false
      player.pause()
    }
  }, [open, player])

  const start = useCallback(() => {
    wantsToPlay.current = true
    setOpen(true)
    if (status.isLoaded) player.play()
  }, [player, status.isLoaded])

  const togglePlay = useCallback(() => {
    if (status.playing) {
      wantsToPlay.current = false
      player.pause()
    } else {
      wantsToPlay.current = true
      if (status.duration > 0 && status.currentTime >= status.duration - 0.5) void player.seekTo(0)
      player.play()
    }
  }, [player, status.playing, status.currentTime, status.duration])

  const skip = useCallback(
    (seconds: number) => {
      const target = Math.max(0, Math.min(status.currentTime + seconds, status.duration || Infinity))
      void player.seekTo(target)
    },
    [player, status.currentTime, status.duration],
  )

  const close = useCallback(() => setOpen(false), [])
  const cycleRate = useCallback(() => setRateIndex((i) => (i + 1) % RATES.length), [])

  return {
    open,
    start,
    close,
    togglePlay,
    skip,
    cycleRate,
    rate,
    recording,
    /** True when no recording exists for the version's language. */
    noRecording: !audios.isLoading && !recording,
    playing: status.playing,
    loading: open && (audio.isLoading || (!!url && !status.isLoaded) || status.isBuffering),
    position: status.currentTime,
    duration: status.duration,
    unavailable: isContentUnavailable(audio.error),
    error: audio.error ?? (status.error ? new Error(status.error) : null),
  }
}
