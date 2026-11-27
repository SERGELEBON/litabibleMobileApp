import { closeOrHome } from '@/lib/navigation'
import { useAudioVersions, useVersions } from '@litabible/hooks'
import { ErrorState, LoadingState, VersionList, useT } from '@litabible/ui'
import { usePreferences } from '@/store/preferences'

export default function AudioVersionsModal() {
  const { locale } = useT()
  const audioId = usePreferences((s) => s.audioId)
  const setAudio = usePreferences((s) => s.setAudio)
  const setVersion = usePreferences((s) => s.setVersion)
  const audios = useAudioVersions()
  const versions = useVersions()

  if (audios.isPending) return <LoadingState />
  if (audios.isError) return <ErrorState onRetry={() => void audios.refetch()} />

  return (
    <VersionList
      items={audios.data}
      selectedId={audioId ?? undefined}
      languageNames={versions.data?.languageNames}
      languageOrder={versions.data?.languageOrder}
      preferredLanguage={locale}
      onSelect={(id) => {
        setAudio(id)
        // Read along: switch the text to the recording's version when it exists.
        const textId = audios.data.find((a) => a.id === id)?.textVersionId
        if (textId && versions.data?.versions.some((v) => v.id === textId)) setVersion(textId)
        closeOrHome()
      }}
    />
  )
}
