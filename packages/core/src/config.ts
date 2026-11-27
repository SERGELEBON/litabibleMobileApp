/**
 * Static SDK configuration. The mobile app never talks to third-party Bible
 * providers directly: every request goes through the LitaBible website API,
 * which keeps provider keys (api.bible, YouVersion, …) server-side.
 */
export const DEFAULT_API_HOST = 'www.litabible.com'
export const DEFAULT_TIMEOUT_MS = 12_000

export const SDK_NAME = 'LitabibleMobileSDK'
export const SDK_VERSION = '1.0.0'

export const SDK_HEADER_NAME = 'X-Litabible-Sdk'
export const INSTALLATION_HEADER_NAME = 'X-Litabible-Installation-Id'

export function buildSdkHeaderValue(): string {
  return `${SDK_NAME}=${SDK_VERSION}`
}

/** Public links mirrored from the website. */
export const LITABIBLE_LINKS = {
  website: 'https://www.litabible.com',
  youtube: 'https://www.youtube.com/@litabible',
  facebook: 'https://web.facebook.com/profile.php?id=61571734105214',
  whatsappGroup: 'https://chat.whatsapp.com/FqfCHONoSsP6JU9Bf1nUZ8',
  sundayMeet: 'https://meet.google.com/ftb-jjbq-udk',
  whatsappChat: 'https://wa.me/2250778254286',
  email: 'mailto:contact@litabible.com',
} as const
