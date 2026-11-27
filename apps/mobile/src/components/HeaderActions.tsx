import { StyleSheet, View } from 'react-native'
import { LanguageButton } from './LanguageButton'
import { ThemeToggleButton } from './ThemeToggleButton'

/** Right side of every header: light/night switch + language. */
export function HeaderActions() {
  return (
    <View style={styles.row}>
      <ThemeToggleButton />
      <LanguageButton />
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
})
