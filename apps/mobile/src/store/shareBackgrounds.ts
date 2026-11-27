import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as ImagePicker from 'expo-image-picker'
import { Directory, File, Paths } from 'expo-file-system'
import { DEFAULT_BACKGROUND_ID } from '@/features/share/backgrounds'

export interface CustomBackground {
  id: string
  uri: string
}

interface ShareBackgroundsState {
  selectedId: string
  custom: CustomBackground[]
  select: (id: string) => void
  /** Opens the photo library (4:5 crop) and keeps a private copy of the photo. */
  addFromLibrary: () => Promise<'added' | 'cancelled' | 'denied'>
  remove: (id: string) => void
}

const MAX_CUSTOM = 12

function backgroundsDir(): Directory {
  const dir = new Directory(Paths.document, 'share-backgrounds')
  if (!dir.exists) dir.create({ intermediates: true })
  return dir
}

export const useShareBackgrounds = create<ShareBackgroundsState>()(
  persist(
    (set, get) => ({
      selectedId: DEFAULT_BACKGROUND_ID,
      custom: [],
      select: (selectedId) => set({ selectedId }),
      addFromLibrary: async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync()
        if (!permission.granted) return 'denied'
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [4, 5],
          quality: 0.85,
        })
        const asset = result.canceled ? undefined : result.assets[0]
        if (!asset) return 'cancelled'
        // The picker returns a cache file that the OS may delete: keep our own copy.
        const id = `custom-${Date.now().toString(36)}`
        const ext = asset.uri.split('.').pop()?.split('?')[0] || 'jpg'
        const target = new File(backgroundsDir(), `${id}.${ext}`)
        await new File(asset.uri).copy(target)
        const custom = [{ id, uri: target.uri }, ...get().custom]
        // Drop the oldest photos beyond the limit (and their files).
        for (const old of custom.slice(MAX_CUSTOM)) deleteFile(old.uri)
        set({ custom: custom.slice(0, MAX_CUSTOM), selectedId: id })
        return 'added'
      },
      remove: (id) => {
        const item = get().custom.find((c) => c.id === id)
        if (item) deleteFile(item.uri)
        set((s) => ({
          custom: s.custom.filter((c) => c.id !== id),
          selectedId: s.selectedId === id ? DEFAULT_BACKGROUND_ID : s.selectedId,
        }))
      },
    }),
    {
      name: 'litabible:share-backgrounds:v1',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)

function deleteFile(uri: string) {
  try {
    const file = new File(uri)
    if (file.exists) file.delete()
  } catch {
    // already gone
  }
}
