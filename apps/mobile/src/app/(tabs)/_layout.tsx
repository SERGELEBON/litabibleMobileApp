import { useEffect } from 'react'
import { router, Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { StyleSheet, type ColorValue } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { fonts, spacing, useT, useTheme } from '@litabible/ui'
import { HeaderActions } from '@/components/HeaderActions'
import { PulsingLanguageIcon } from '@/components/PulsingLanguageIcon'
import { usePreferences } from '@/store/preferences'

type IconName = React.ComponentProps<typeof Ionicons>['name']

function tabIcon(name: IconName) {
  return function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Ionicons name={name} size={size} color={typeof color === 'string' ? color : undefined} />
  }
}

/** Bottom bar: LitaBible blue, slightly lighter at the top (website header band). */
const TAB_GRADIENT = {
  light: ['#2a63bd', '#1a4fa0', '#143d7a'] as const,
  dark: ['#1d4486', '#14326a', '#0c2148'] as const,
}

function TabBarBackground({ scheme }: { scheme: 'light' | 'dark' }) {
  return <LinearGradient colors={TAB_GRADIENT[scheme]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
}

function LanguagesTabIcon({ focused }: { focused: boolean }) {
  return <PulsingLanguageIcon focused={focused} />
}

export default function TabsLayout() {
  const { colors, scheme } = useTheme()
  const { t } = useT()
  useFirstLaunchLanguage()
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#f5c518',
        tabBarInactiveTintColor: 'rgba(255,255,255,0.78)',
        tabBarStyle: { backgroundColor: 'transparent', borderTopWidth: 0, elevation: 8 },
        tabBarBackground: () => <TabBarBackground scheme={scheme} />,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 10, letterSpacing: -0.1 },
        // Six tabs: no side padding so the longest labels ("Aujourd’hui") fit.
        tabBarItemStyle: { paddingHorizontal: 0 },
        headerStyle: { backgroundColor: '#1a4fa0' },
        headerTintColor: '#ffffff',
        headerTitleStyle: { fontFamily: fonts.bold },
        sceneStyle: { backgroundColor: colors.background },
        headerRight: () => <HeaderActions />,
        headerRightContainerStyle: { paddingRight: spacing.lg },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.bible'),
          headerShown: false,
          tabBarIcon: tabIcon('book'),
        }}
      />
      <Tabs.Screen
        name="today"
        options={{
          title: t('tabs.today'),
          headerTitle: t('today.title'),
          tabBarIcon: tabIcon('sunny'),
        }}
      />
      <Tabs.Screen
        name="languages"
        options={{
          title: t('tabs.languages'),
          headerTitle: t('languages.header'),
          tabBarIcon: LanguagesTabIcon,
          tabBarAccessibilityLabel: t('languages.header'),
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: t('tabs.calendar'),
          tabBarIcon: tabIcon('calendar'),
        }}
      />
      <Tabs.Screen
        name="videos"
        options={{
          title: t('tabs.videos'),
          headerTitle: t('tabs.videos'),
          tabBarIcon: tabIcon('play-circle'),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: t('tabs.more'),
          tabBarIcon: tabIcon('menu'),
        }}
      />
    </Tabs>
  )
}

/** First launch: the app is in English — show the language screen right away. */
function useFirstLaunchLanguage() {
  useEffect(() => {
    const open = () => {
      if (!usePreferences.getState().languageChosen) router.push('/language')
    }
    if (usePreferences.persist.hasHydrated()) {
      open()
      return
    }
    return usePreferences.persist.onFinishHydration(open)
  }, [])
}
