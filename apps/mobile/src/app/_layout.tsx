import { useEffect } from 'react'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import {
  OpenSans_400Regular,
  OpenSans_400Regular_Italic,
  OpenSans_600SemiBold,
  OpenSans_700Bold,
  useFonts,
} from '@expo-google-fonts/open-sans'
import { fonts, useT, useTheme } from '@litabible/ui'
import { AppProviders } from '@/providers/AppProviders'
import { HeaderActions } from '@/components/HeaderActions'

export { ErrorBoundary } from 'expo-router'

export const unstable_settings = {
  anchor: '(tabs)',
}

// Header band is always the brand blue (website header), in light and dark mode.
const BRAND_HEADER = '#1a4fa0'

void SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const [loaded, error] = useFonts({
    OpenSans_400Regular,
    OpenSans_400Regular_Italic,
    OpenSans_600SemiBold,
    OpenSans_700Bold,
  })

  useEffect(() => {
    if (loaded || error) void SplashScreen.hideAsync()
  }, [loaded, error])

  if (!loaded && !error) return null

  return (
    <AppProviders>
      <RootStack />
    </AppProviders>
  )
}

function RootStack() {
  const { colors } = useTheme()
  const { t } = useT()
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: BRAND_HEADER },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontFamily: fonts.bold },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="books" options={{ presentation: 'modal', title: t('reader.select_book') }} />
        <Stack.Screen name="versions" options={{ presentation: 'modal', title: t('reader.select_version') }} />
        <Stack.Screen name="audio-versions" options={{ presentation: 'modal', title: t('reader.select_audio') }} />
        <Stack.Screen name="search" options={{ presentation: 'modal', title: t('reader.search') }} />
        <Stack.Screen name="about/[section]" options={{ title: t('nav.apropos') }} />
        <Stack.Screen name="contact" options={{ title: t('nav.contact') }} />
        <Stack.Screen name="sunday" options={{ title: t('nav.rdv') }} />
        <Stack.Screen name="language" options={{ presentation: 'modal', title: t('language.title') }} />
        <Stack.Screen name="share-verse" options={{ presentation: 'modal', title: t('share.title') }} />
        <Stack.Screen name="film/[id]" options={{ title: t('films.tab_films'), headerRight: () => <HeaderActions /> }} />
      </Stack>
    </>
  )
}
