import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { StyleSheet, View } from 'react-native'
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
import { LaunchScreen } from '@/components/LaunchScreen'
import { usePreferences } from '@/store/preferences'
import { useVerseOfDayScheduler } from '@/features/verse-of-day/useVerseOfDay'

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

  // The native splash stays up until the fonts are ready; the JS LaunchScreen
  // (same blue + logo) then takes over and hides it once laid out.
  if (!loaded && !error) return null

  return (
    <AppProviders>
      <View style={styles.root}>
        <RootStack />
        <LaunchGate />
      </View>
    </AppProviders>
  )
}

/** On first launch the logo stays this long, while the language picker opens beneath it. */
const FIRST_LAUNCH_MIN_MS = 1800

const subscribeHydration = (onChange: () => void) => usePreferences.persist.onFinishHydration(onChange)
const getHydrated = () => usePreferences.persist.hasHydrated()

/**
 * Logo + loader shown while the stored preferences load. First launch: kept
 * on screen a little longer, then fades to reveal the language picker (opened
 * by the tabs layout). Later launches: fades out as soon as everything is ready.
 */
function LaunchGate() {
  const hydrated = useSyncExternalStore(subscribeHydration, getHydrated)
  const [minElapsed, setMinElapsed] = useState(false)
  const [visible, setVisible] = useState(true)
  const firstLaunch = useRef<boolean | null>(null)

  useEffect(() => {
    if (!hydrated) return
    firstLaunch.current ??= !usePreferences.getState().languageChosen
    const id = setTimeout(() => setMinElapsed(true), firstLaunch.current ? FIRST_LAUNCH_MIN_MS : 150)
    return () => clearTimeout(id)
  }, [hydrated])

  const hide = useCallback(() => setVisible(false), [])
  const hideNativeSplash = useCallback(() => void SplashScreen.hideAsync().catch(() => undefined), [])

  if (!visible) return null
  return <LaunchScreen done={hydrated && minElapsed} onHidden={hide} onReady={hideNativeSplash} />
}

function RootStack() {
  const { colors } = useTheme()
  const { t } = useT()
  useVerseOfDayScheduler()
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
        <Stack.Screen name="films/[lang]" options={{ title: t('films.tab_films'), headerRight: () => <HeaderActions /> }} />
      </Stack>
    </>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
})
