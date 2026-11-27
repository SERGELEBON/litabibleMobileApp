import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useColorScheme } from 'react-native'
import { darkColors, lightColors, type ThemeColors } from './tokens'

export type ColorSchemePreference = 'light' | 'dark' | 'system'

export interface Theme {
  scheme: 'light' | 'dark'
  colors: ThemeColors
}

const ThemeContext = createContext<Theme>({ scheme: 'light', colors: lightColors })

export function ThemeProvider({
  preference = 'system',
  children,
}: {
  preference?: ColorSchemePreference
  children: ReactNode
}) {
  const system = useColorScheme()
  const scheme = preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference
  const value = useMemo<Theme>(
    () => ({ scheme, colors: scheme === 'dark' ? darkColors : lightColors }),
    [scheme],
  )
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): Theme {
  return useContext(ThemeContext)
}
