import { router } from 'expo-router'

/**
 * Close a modal / picker. When the app was (re)opened directly on it — fast
 * refresh, deep link, Android process restore — there is nothing to go back
 * to, and `router.back()` would throw "GO_BACK was not handled": go to the
 * Bible reader instead.
 */
export function closeOrHome() {
  if (router.canGoBack()) router.back()
  else router.replace('/')
}
