import { useEffect, useState, type ReactNode } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'
import { defaultShouldDehydrateQuery } from '@tanstack/react-query'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { LitabibleProvider, createLitabibleQueryClient } from '@litabible/hooks'
import { I18nProvider, ThemeProvider } from '@litabible/ui'
import { usePreferences } from '@/store/preferences'
import { getInstallationId } from '@/lib/installationId'
import { setupQueryManagers } from '@/lib/queryManagers'

const queryClient = createLitabibleQueryClient()

const persister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'litabible:query-cache:v1',
  throttleTime: 2000,
})

const persistOptions = {
  persister,
  maxAge: 30 * 24 * 60 * 60 * 1000,
  // Bump when the cached data shape changes, to drop incompatible caches.
  buster: 'core-1',
  dehydrateOptions: {
    // Signed audio URLs expire: never persist queries flagged `meta.persist = false`.
    shouldDehydrateQuery: (query: Parameters<typeof defaultShouldDehydrateQuery>[0]) =>
      defaultShouldDehydrateQuery(query) && query.meta?.persist !== false,
  },
}

export function AppProviders({ children }: { children: ReactNode }) {
  const locale = usePreferences((s) => s.locale)
  const colorScheme = usePreferences((s) => s.colorScheme)
  const [installationId, setInstallationId] = useState<string>()

  useEffect(() => setupQueryManagers(), [])
  useEffect(() => {
    getInstallationId().then(setInstallationId, () => undefined)
  }, [])

  return (
    <SafeAreaProvider>
      <LitabibleProvider
        queryClient={queryClient}
        persistOptions={persistOptions}
        installationId={installationId}
        arclightApiKey={process.env.EXPO_PUBLIC_ARCLIGHT_API_KEY || undefined}
      >
        <ThemeProvider preference={colorScheme}>
          <I18nProvider locale={locale}>{children}</I18nProvider>
        </ThemeProvider>
      </LitabibleProvider>
    </SafeAreaProvider>
  )
}
