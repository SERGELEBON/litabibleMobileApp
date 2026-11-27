import { useEffect, useState } from 'react'
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

const SIZE = 40
const YELLOW = '#f5c518'
const INK = '#14326a'

/**
 * Tab icon of the "Languages" tab: a raised yellow disc with a globe and a
 * soft halo that pulses to draw the eye. Runs on the native driver (no JS
 * work per frame) and stays still when the system "reduce motion" setting is on.
 */
export function PulsingLanguageIcon({ focused }: { focused: boolean }) {
  const [pulse] = useState(() => new Animated.Value(0))
  const reduceMotion = useReduceMotion()

  useEffect(() => {
    if (reduceMotion) {
      pulse.setValue(0)
      return
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.delay(500),
      ]),
    )
    loop.start()
    return () => loop.stop()
  }, [pulse, reduceMotion])

  const haloScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.75] })
  const haloOpacity = pulse.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.55, 0] })

  return (
    <View style={styles.wrap} pointerEvents="none">
      {reduceMotion ? null : (
        <Animated.View style={[styles.halo, { opacity: haloOpacity, transform: [{ scale: haloScale }] }]} />
      )}
      <View style={[styles.disc, focused ? styles.discFocused : null]}>
        <Ionicons name="language" size={22} color={INK} />
      </View>
    </View>
  )
}

function useReduceMotion() {
  const [reduce, setReduce] = useState(false)
  useEffect(() => {
    let mounted = true
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (mounted) setReduce(value)
    })
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce)
    return () => {
      mounted = false
      sub.remove()
    }
  }, [])
  return reduce
}

const styles = StyleSheet.create({
  wrap: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center', marginTop: -14 },
  halo: { position: 'absolute', width: SIZE, height: SIZE, borderRadius: SIZE / 2, backgroundColor: YELLOW },
  disc: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: YELLOW,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  discFocused: { borderColor: INK },
})
