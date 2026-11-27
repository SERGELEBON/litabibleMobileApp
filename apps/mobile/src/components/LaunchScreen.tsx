import { useEffect, useState } from 'react'
import { ActivityIndicator, Animated, Easing, Image, StyleSheet, View } from 'react-native'
import { AppText, fonts, useT } from '@litabible/ui'

const LOGO = require('../../assets/brand/logo-white.png')

/** Same blue as the native splash (app.json → expo-splash-screen) for a seamless hand-off. */
export const LAUNCH_BACKGROUND = '#1a4fa0'

interface LaunchScreenProps {
  /** When true the screen fades out, then calls `onHidden`. */
  done: boolean
  onHidden: () => void
  /** Called once laid out: the native splash can be hidden without a flash. */
  onReady?: () => void
}

/**
 * Branded loading screen shown over the app at launch: the logo appears
 * (fade + slight zoom), then the screen fades away once the app is ready —
 * on first launch, revealing the language picker already open beneath it.
 */
export function LaunchScreen({ done, onHidden, onReady }: LaunchScreenProps) {
  const { t } = useT()
  const [logo] = useState(() => new Animated.Value(0))
  const [screen] = useState(() => new Animated.Value(1))

  useEffect(() => {
    Animated.timing(logo, {
      toValue: 1,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start()
  }, [logo])

  useEffect(() => {
    if (!done) return
    const animation = Animated.timing(screen, {
      toValue: 0,
      duration: 380,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    })
    animation.start(({ finished }) => {
      if (finished) onHidden()
    })
    return () => animation.stop()
  }, [done, screen, onHidden])

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.container, { opacity: screen }]}
      pointerEvents={done ? 'none' : 'auto'}
      onLayout={onReady}
      accessibilityRole="progressbar"
      accessibilityLabel="LitaBible"
    >
      <Animated.View
        style={[
          styles.brand,
          { opacity: logo, transform: [{ scale: logo.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] },
        ]}
      >
        <Image source={LOGO} style={styles.logo} resizeMode="contain" accessibilityIgnoresInvertColors />
        <AppText style={styles.name} color="#ffffff">
          LitaBible
        </AppText>
        <AppText style={styles.tagline} color="rgba(255,255,255,0.85)">
          {t('header.tagline')}
        </AppText>
      </Animated.View>
      <View style={styles.footer}>
        <ActivityIndicator color="#f5c518" size="small" />
        <AppText style={styles.site} color="rgba(255,255,255,0.7)">
          litabible.com
        </AppText>
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: { backgroundColor: LAUNCH_BACKGROUND, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  brand: { alignItems: 'center', paddingHorizontal: 32 },
  logo: { width: 180, height: 160 },
  name: { fontFamily: fonts.bold, fontSize: 34, marginTop: 20, letterSpacing: 0.5 },
  tagline: { fontFamily: fonts.regular, fontSize: 16, marginTop: 6, textAlign: 'center' },
  footer: { position: 'absolute', bottom: 64, alignItems: 'center', gap: 10 },
  site: { fontFamily: fonts.semibold, fontSize: 13, letterSpacing: 1 },
})
