import { Stack, useLocalSearchParams } from 'expo-router'
import { useT } from '@litabible/ui'
import { FilmsList } from '@/features/films/FilmsList'

/** Bible films dubbed in one local language (Languages tab → "Films"). */
export default function LanguageFilmsScreen() {
  const { t } = useT()
  const { lang, name } = useLocalSearchParams<{ lang: string; name?: string }>()
  const languageId = Number(lang)
  const label = name ?? ''
  return (
    <>
      <Stack.Screen options={{ title: t('languages.films_title', { name: label }) }} />
      <FilmsList languageId={Number.isFinite(languageId) ? languageId : undefined} intro={t('languages.films_intro', { name: label })} />
    </>
  )
}
