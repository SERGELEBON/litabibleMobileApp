import { useMemo, useRef, useState, type ComponentRef } from 'react'
import { Alert, Image, Pressable, ScrollView, Share, StyleSheet, View, useWindowDimensions } from 'react-native'
import { closeOrHome } from '@/lib/navigation'
import { Ionicons } from '@expo/vector-icons'
import { captureRef } from 'react-native-view-shot'
import * as Sharing from 'expo-sharing'
import { LITABIBLE_LINKS } from '@litabible/core'
import { AppText, Button, MessageState, VerseShareCard, radius, spacing, useT, useTheme } from '@litabible/ui'
import { useShareDraft } from '@/store/shareDraft'
import { useShareBackgrounds } from '@/store/shareBackgrounds'
import { BUILT_IN_BACKGROUNDS, customBackground, type BackgroundOption } from '@/features/share/backgrounds'

const LOGO = require('../../assets/brand/logo-white.png')

export default function ShareVerseScreen() {
  const { t } = useT()
  const { colors } = useTheme()
  const { width } = useWindowDimensions()
  const draft = useShareDraft((s) => s.draft)
  const { selectedId, custom, select, addFromLibrary, remove } = useShareBackgrounds()
  const cardRef = useRef<ComponentRef<typeof View>>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const customOptions = useMemo(() => custom.map((c) => customBackground(c.id, c.uri)), [custom])
  const photos = BUILT_IN_BACKGROUNDS.filter((b) => b.background.kind === 'image')
  const solids = BUILT_IN_BACKGROUNDS.filter((b) => b.background.kind === 'color')
  const selected =
    [...customOptions, ...BUILT_IN_BACKGROUNDS].find((b) => b.id === selectedId) ?? BUILT_IN_BACKGROUNDS[0]!

  if (!draft) {
    return <MessageState icon="share-social-outline" title={t('share.title')} actionLabel={t('common.close')} onAction={() => closeOrHome()} />
  }

  const cardWidth = Math.min(width - spacing.lg * 2, 520)
  const plainText = `« ${draft.text} »\n— ${draft.reference} (${draft.versionId})\n${LITABIBLE_LINKS.website}`

  const shareText = async () => {
    await Share.share({ message: plainText }).catch(() => undefined)
  }

  const shareImage = async () => {
    setBusy(true)
    setFailed(false)
    try {
      const uri = await captureRef(cardRef, { format: 'png', quality: 1, result: 'tmpfile', width: 1080, height: 1350 })
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: t('share.title'), UTI: 'public.png' })
      } else {
        await shareText()
      }
    } catch {
      setFailed(true)
      await shareText()
    } finally {
      setBusy(false)
    }
  }

  const addPhoto = async () => {
    const result = await addFromLibrary().catch(() => 'cancelled' as const)
    if (result === 'denied') Alert.alert(t('share.add_photo'), t('share.photo_permission'))
  }

  const confirmRemove = (id: string) =>
    Alert.alert(t('share.remove_photo'), t('share.remove_photo_confirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('share.remove_photo'), style: 'destructive', onPress: () => remove(id) },
    ])

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.preview}>
        <VerseShareCard
          ref={cardRef}
          width={cardWidth}
          text={draft.text}
          reference={draft.reference}
          versionLabel={draft.versionId}
          background={selected.background}
          logo={LOGO}
        />
      </View>

      <Section title={t('share.mine')}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('share.add_photo')}
          onPress={addPhoto}
          style={({ pressed }) => [styles.thumb, styles.addTile, { borderColor: colors.brand, opacity: pressed ? 0.7 : 1 }]}
        >
          <Ionicons name="add" size={28} color={colors.brand} />
          <AppText variant="caption" color={colors.brand} numberOfLines={1}>
            {t('share.add_photo')}
          </AppText>
        </Pressable>
        {customOptions.map((option) => (
          <Thumb
            key={option.id}
            option={option}
            selected={option.id === selected.id}
            onPress={() => select(option.id)}
            onLongPress={() => confirmRemove(option.id)}
            label={t('share.add_photo')}
          />
        ))}
      </Section>

      <Section title={t('share.photos')}>
        {photos.map((option) => (
          <Thumb
            key={option.id}
            option={option}
            selected={option.id === selected.id}
            onPress={() => select(option.id)}
            label={option.labelKey ? t(option.labelKey) : option.id}
          />
        ))}
      </Section>

      <Section title={t('share.colors')}>
        {solids.map((option) => (
          <Thumb
            key={option.id}
            option={option}
            selected={option.id === selected.id}
            onPress={() => select(option.id)}
            label={option.labelKey ? t(option.labelKey) : option.id}
          />
        ))}
      </Section>

      {failed ? (
        <AppText variant="caption" color={colors.danger}>
          {t('share.error')}
        </AppText>
      ) : null}
      <Button icon="image-outline" label={busy ? t('share.preparing') : t('share.image')} loading={busy} onPress={shareImage} />
      <Button variant="outline" icon="text-outline" label={t('share.text')} onPress={shareText} disabled={busy} />
      <AppText variant="caption" muted style={styles.credit}>
        {t('share.credit')}
      </AppText>
    </ScrollView>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="label" muted>
        {title}
      </AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {children}
      </ScrollView>
    </View>
  )
}

function Thumb({
  option,
  selected,
  onPress,
  onLongPress,
  label,
}: {
  option: BackgroundOption
  selected: boolean
  onPress: () => void
  onLongPress?: () => void
  label: string
}) {
  const { colors } = useTheme()
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      onPress={onPress}
      onLongPress={onLongPress}
      style={[styles.thumb, { borderColor: selected ? colors.accent : colors.border }]}
    >
      {option.thumbnail ? (
        <Image source={option.thumbnail} style={styles.thumbImage} resizeMode="cover" />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: option.thumbnailColor }]} />
      )}
      {selected ? (
        <View style={styles.check}>
          <Ionicons name="checkmark-circle" size={22} color="#f5c518" />
        </View>
      ) : null}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  preview: { alignItems: 'center', marginBottom: spacing.sm },
  section: { gap: spacing.xs },
  row: { gap: spacing.sm, paddingVertical: 2 },
  thumb: { width: 72, height: 90, borderRadius: radius.sm, borderWidth: 3, overflow: 'hidden' },
  thumbImage: { width: '100%', height: '100%' },
  addTile: { alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed', gap: 2 },
  check: { position: 'absolute', top: 2, right: 2 },
  credit: { textAlign: 'center' },
})
