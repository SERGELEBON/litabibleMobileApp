import type { ComponentRef, Ref } from 'react'
import { Image, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native'
import { fonts } from '../../theme/tokens'

export type ShareBackground =
  | { kind: 'image'; source: ImageSourcePropType; overlay?: string; textAlign?: 'top' | 'center' }
  | { kind: 'color'; color: string }

export interface VerseShareCardProps {
  text: string
  reference: string
  versionLabel?: string
  background: ShareBackground
  logo?: ImageSourcePropType
  footer?: string
  /** Card width in dp; height follows a 4:5 ratio (Instagram / WhatsApp status friendly). */
  width: number
  /** Native view to capture with react-native-view-shot (React 19 ref-as-prop). */
  ref?: Ref<ComponentRef<typeof View>>
}

/** Font size that keeps long passages inside the card. */
function fitFontSize(length: number, width: number): number {
  const base = width / 14
  if (length < 90) return Math.round(base * 1.25)
  if (length < 180) return Math.round(base)
  if (length < 320) return Math.round(base * 0.82)
  if (length < 520) return Math.round(base * 0.68)
  return Math.round(base * 0.56)
}

/**
 * Image rendered (then captured with react-native-view-shot) when a verse is
 * shared: the verse on the website's "open Bible" background, the reference
 * in the brand yellow and the LitaBible signature.
 */
export function VerseShareCard({
  text,
  reference,
  versionLabel,
  background,
  logo,
  footer = 'litabible.com',
  width,
  ref,
}: VerseShareCardProps) {
  const height = Math.round(width * 1.25)
  const size = fitFontSize(text.length, width)
  const pad = Math.round(width * 0.08)
  const topAligned = background.kind === 'image' && background.textAlign === 'top'

  const content = (
    <View style={[styles.inner, { padding: pad }]}>
      <View style={[styles.body, topAligned ? styles.top : styles.center]}>
        <Text style={[styles.quote, { fontSize: size * 2.2, lineHeight: size * 2.2 }]}>“</Text>
        <Text style={[styles.text, { fontSize: size, lineHeight: Math.round(size * 1.42) }]}>{text}</Text>
        <Text style={[styles.reference, { fontSize: Math.round(size * 0.8), marginTop: Math.round(size * 0.8) }]}>
          {reference}
          {versionLabel ? <Text style={styles.version}>{`  ·  ${versionLabel}`}</Text> : null}
        </Text>
      </View>
      <View style={styles.footer}>
        {logo ? <Image source={logo} style={{ width: width * 0.085, height: width * 0.075 }} resizeMode="contain" /> : null}
        <Text style={[styles.brand, { fontSize: Math.round(width * 0.04) }]}>
          Lita<Text style={styles.brandAccent}>Bible</Text>
        </Text>
        <Text style={[styles.site, { fontSize: Math.round(width * 0.032) }]}>{footer}</Text>
      </View>
    </View>
  )

  return (
    <View ref={ref} collapsable={false} style={[styles.card, { width, height }]}>
      {background.kind === 'image' ? (
        <>
          <Image source={background.source} style={[StyleSheet.absoluteFill, { width, height }]} resizeMode="cover" />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: background.overlay ?? 'rgba(0,0,0,0.35)' }]} />
          {content}
        </>
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: background.color }]}>{content}</View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden', borderRadius: 6, backgroundColor: '#000' },
  inner: { flex: 1, justifyContent: 'space-between' },
  body: { flex: 1 },
  top: { justifyContent: 'flex-start', paddingTop: '4%' },
  center: { justifyContent: 'center' },
  quote: { color: '#f5c518', fontFamily: fonts.bold, marginBottom: -8 },
  text: {
    color: '#ffffff',
    fontFamily: fonts.semibold,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  reference: {
    color: '#f5c518',
    fontFamily: fonts.bold,
    letterSpacing: 0.3,
    textShadowColor: 'rgba(0,0,0,0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  version: { color: 'rgba(255,255,255,0.85)', fontFamily: fonts.semibold },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brand: {
    color: '#ffffff',
    fontFamily: fonts.bold,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  brandAccent: { color: '#f5c518' },
  site: { color: 'rgba(255,255,255,0.8)', fontFamily: fonts.regular, marginLeft: 'auto' },
})
