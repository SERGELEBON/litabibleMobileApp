/*
 * Design tokens taken from the LitaBible website (Tailwind classes in
 * src/components/lt/*): brand blue #1a4fa0, hover blue #143d7a, yellow accent
 * (logo "Bible" + Subscribe button), ink #2d2d2d, muted #6b6b6b, border #e2e0dc.
 */

export interface ThemeColors {
  brand: string
  brandDark: string
  onBrand: string
  accent: string
  onAccent: string
  background: string
  surface: string
  surfaceMuted: string
  text: string
  textMuted: string
  border: string
  black: string
  onBlack: string
  danger: string
  success: string
  overlay: string
  verseNumber: string
  selection: string
}

export const lightColors: ThemeColors = {
  brand: '#1a4fa0',
  brandDark: '#143d7a',
  onBrand: '#ffffff',
  accent: '#f5c518',
  onAccent: '#1a1a1a',
  background: '#f4f2ee',
  surface: '#ffffff',
  surfaceMuted: '#efedea',
  text: '#2d2d2d',
  textMuted: '#6b6b6b',
  border: '#e2e0dc',
  black: '#000000',
  onBlack: '#ffffff',
  danger: '#b3261e',
  success: '#1e7d32',
  overlay: 'rgba(0,0,0,0.45)',
  verseNumber: '#1a4fa0',
  selection: 'rgba(26,79,160,0.14)',
}

export const darkColors: ThemeColors = {
  brand: '#7aa7ec',
  brandDark: '#1a4fa0',
  onBrand: '#0d1420',
  accent: '#f5c518',
  onAccent: '#1a1a1a',
  background: '#121417',
  surface: '#1b1e23',
  surfaceMuted: '#24282e',
  text: '#e8e6e3',
  textMuted: '#a3a09b',
  border: '#33373e',
  black: '#e8e6e3',
  onBlack: '#121417',
  danger: '#f2b8b5',
  success: '#7dd87d',
  overlay: 'rgba(0,0,0,0.6)',
  verseNumber: '#7aa7ec',
  selection: 'rgba(122,167,236,0.18)',
}

/** Same six marker colours as the website highlight toolbar. */
export const HIGHLIGHT_COLORS = [
  { hex: '#f5c400', key: 'yellow' },
  { hex: '#ff9d3c', key: 'orange' },
  { hex: '#ff6b6b', key: 'red' },
  { hex: '#7dd87d', key: 'green' },
  { hex: '#9ec5fe', key: 'blue' },
  { hex: '#d8a4f0', key: 'purple' },
] as const

export const LITURGICAL_COLORS: Record<string, string> = {
  green: '#2e7d32',
  violet: '#6a1b9a',
  red: '#c62828',
  white: '#e0ddd6',
  rose: '#e091b4',
  gold: '#c9a227',
}

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const
export const radius = { sm: 4, md: 8, lg: 14, pill: 999 } as const

/** Open Sans — the only font of the website (weights 400/600/700). */
export const fonts = {
  regular: 'OpenSans_400Regular',
  semibold: 'OpenSans_600SemiBold',
  bold: 'OpenSans_700Bold',
  italic: 'OpenSans_400Regular_Italic',
} as const

export const fontSize = { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, xxl: 28 } as const
