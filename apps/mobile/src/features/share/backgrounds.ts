import type { ImageSourcePropType } from 'react-native'
import type { ShareBackground } from '@litabible/ui'

export interface BackgroundOption {
  id: string
  /** i18n key, or a literal label for user photos. */
  labelKey?: string
  background: ShareBackground
  thumbnail?: ImageSourcePropType
  thumbnailColor?: string
}

const photo = (id: string, source: ImageSourcePropType, overlay = 'rgba(0,0,0,0.38)'): BackgroundOption => ({
  id,
  background: { kind: 'image', source, overlay, textAlign: 'center' },
  thumbnail: source,
})

/**
 * Built-in backgrounds for shared verses. "Open Bible" is the website's own
 * background (default); the 14 photos come from Unsplash (free licence,
 * see assets/backgrounds/CREDITS.json).
 */
export const BUILT_IN_BACKGROUNDS: BackgroundOption[] = [
  {
    id: 'bible',
    labelKey: 'share.bg.bible',
    background: { kind: 'image', source: require('../../../assets/brand/vitrail-bg.jpg'), overlay: 'rgba(0,0,0,0.34)', textAlign: 'top' },
    thumbnail: require('../../../assets/brand/vitrail-bg.jpg'),
  },
  photo('open-book', require('../../../assets/backgrounds/open-book.jpg'), 'rgba(0,0,0,0.5)'),
  photo('sunset-field', require('../../../assets/backgrounds/sunset-field.jpg')),
  photo('golden-light', require('../../../assets/backgrounds/golden-light.jpg'), 'rgba(0,0,0,0.45)'),
  photo('wheat-sky', require('../../../assets/backgrounds/wheat-sky.jpg')),
  photo('sea-sunset', require('../../../assets/backgrounds/sea-sunset.jpg')),
  photo('desert-dusk', require('../../../assets/backgrounds/desert-dusk.jpg'), 'rgba(0,0,0,0.3)'),
  photo('dawn-sea', require('../../../assets/backgrounds/dawn-sea.jpg'), 'rgba(0,0,0,0.42)'),
  photo('mountain-sky', require('../../../assets/backgrounds/mountain-sky.jpg')),
  photo('clouds', require('../../../assets/backgrounds/clouds.jpg')),
  photo('mountains', require('../../../assets/backgrounds/mountains.jpg'), 'rgba(0,0,0,0.45)'),
  photo('coast-forest', require('../../../assets/backgrounds/coast-forest.jpg')),
  photo('path', require('../../../assets/backgrounds/path.jpg')),
  photo('lake', require('../../../assets/backgrounds/lake.jpg')),
  photo('heaven-light', require('../../../assets/backgrounds/heaven-light.jpg'), 'rgba(0,0,0,0.42)'),
  { id: 'blue', labelKey: 'share.bg.blue', background: { kind: 'color', color: '#1a4fa0' }, thumbnailColor: '#1a4fa0' },
  { id: 'dark', labelKey: 'share.bg.dark', background: { kind: 'color', color: '#14181f' }, thumbnailColor: '#14181f' },
]

export const DEFAULT_BACKGROUND_ID = 'bible'

export function customBackground(id: string, uri: string): BackgroundOption {
  return {
    id,
    background: { kind: 'image', source: { uri }, overlay: 'rgba(0,0,0,0.4)', textAlign: 'center' },
    thumbnail: { uri },
  }
}
