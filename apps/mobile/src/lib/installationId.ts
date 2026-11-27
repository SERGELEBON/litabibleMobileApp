import AsyncStorage from '@react-native-async-storage/async-storage'

const KEY = 'litabible:installation-id'

function randomId(): string {
  const bytes = Array.from({ length: 16 }, () => Math.floor(Math.random() * 256))
  return bytes.map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Anonymous per-install id (no personal data), sent as X-Litabible-Installation-Id. */
export async function getInstallationId(): Promise<string> {
  const existing = await AsyncStorage.getItem(KEY)
  if (existing) return existing
  const id = randomId()
  await AsyncStorage.setItem(KEY, id)
  return id
}
