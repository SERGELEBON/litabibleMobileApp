import { closeOrHome } from '@/lib/navigation'
import { useVersions } from '@litabible/hooks'
import { ErrorState, LoadingState, VersionList, useT } from '@litabible/ui'
import { usePreferences } from '@/store/preferences'

export default function VersionsModal() {
  const { locale } = useT()
  const versionId = usePreferences((s) => s.versionId)
  const setVersion = usePreferences((s) => s.setVersion)
  const versions = useVersions()

  if (versions.isPending) return <LoadingState />
  if (versions.isError) return <ErrorState onRetry={() => void versions.refetch()} />

  return (
    <VersionList
      items={versions.data.versions}
      selectedId={versionId}
      languageNames={versions.data.languageNames}
      languageOrder={versions.data.languageOrder}
      preferredLanguage={locale}
      onSelect={(id) => {
        setVersion(id)
        closeOrHome()
      }}
    />
  )
}
