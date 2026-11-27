import { closeOrHome } from '@/lib/navigation'
import { useVersions } from '@litabible/hooks'
import { BookPicker } from '@litabible/ui'
import { usePreferences } from '@/store/preferences'

export default function BooksModal() {
  const position = usePreferences((s) => s.position)
  const versionId = usePreferences((s) => s.versionId)
  const openChapter = usePreferences((s) => s.openChapter)
  const ntOnly = useVersions().data?.versions.find((v) => v.id === versionId)?.ntOnly
  return (
    <BookPicker
      currentBookId={position.bookId}
      currentChapter={position.chapter}
      ntOnly={ntOnly}
      onSelect={(bookId, chapter) => {
        openChapter({ bookId, chapter })
        closeOrHome()
      }}
    />
  )
}
