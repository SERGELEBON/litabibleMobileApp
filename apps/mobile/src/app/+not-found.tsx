import { router, Stack } from 'expo-router'
import { MessageState, useT } from '@litabible/ui'

export default function NotFoundScreen() {
  const { t } = useT()
  return (
    <>
      <Stack.Screen options={{ title: '404' }} />
      <MessageState icon="help-circle-outline" title="404" actionLabel={t('tabs.bible')} onAction={() => router.replace('/')} />
    </>
  )
}
