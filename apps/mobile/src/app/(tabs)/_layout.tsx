import { useEffect } from 'react'
import { router, Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import type { ColorValue } from 'react-native'
import { fonts, spacing, useT, useTheme } from '@litabible/ui'
import { HeaderActions } from '@/components/HeaderActions'
import { usePreferences } from '@/store/preferences'

type IconName = React.ComponentProps<typeof Ionicons>['name']

function tabIcon(name: IconName) {
  return function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Ionicons name={name} size={size} color={typeof color === 'string' ? color : undefined} />
  }
}

export default function TabsLayout() {
  const { colors } = useTheme()
  const { t } = useT()
  useFirstLaunchLanguage()
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 11 },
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
