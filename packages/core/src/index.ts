// @litabible/core — framework-agnostic layer (no React). Mirrors the
// YouVersion `platform-core` package: HTTP client + schemas + domain clients.

export { DEFAULT_API_HOST, DEFAULT_TIMEOUT_MS, LITABIBLE_LINKS, SDK_NAME, SDK_VERSION } from './config'
export {
  ApiClient,
  ApiError,
  ApiResponseError,
  ApiTimeoutError,
  getApiErrorCode,
  getHttpStatus,
  type ApiConfig,
  type QueryParams,
  type RequestOptions,
} from './client'
export {
  BibleClient,
  ContactClient,
  ContentUnavailableError,
  MediaClient,
  MIN_SEARCH_LENGTH,
  SEARCH_UNSUPPORTED,
  isContentUnavailable,
  videoThumbnailUrl,
  videoWatchUrl,
  type ChapterRequest,
  type ContentUnavailableReason,
} from './clients'
export * from './schemas'

export { isLocale, LOCALES, type Locale } from './locale'
export * from './dates'

// Bible canon & references
export {
  BOOKS,
  NEW_TESTAMENT,
  OLD_TESTAMENT,
  bookName,
  formatReference,
  getAdjacentChapter,
  getBook,
  getBookByUsfm,
  isValidChapter,
  osisToBookId,
  verseKey,
  type CanonBook,
  type ChapterRef,
  type Testament,
} from './bible/canon'
export { parseReference, resolveBookId, type PassageReference } from './bible/reference'

// Reading plan & calendar (static data, same as the website)
export type { DayInfo, LiturgicalColor, ReadingInfo, ReadingType } from './liturgy/types'
export { getDayInfo, getMonthCalendar, getMonthCalendarLocalized, localizeDayInfo } from './liturgy/liturgical-calendar'
export { getReadingForDate, readingPlan, readingReference, type ReadingPlanItem } from './liturgy/reading-plan'

// Bible films (Jesus Film Project — Arclight API, free, no key required)
export {
  ARCLIGHT_HOST,
  ARCLIGHT_LANGUAGE_IDS,
  FEATURED_FILM_IDS,
  FilmSchema,
  FilmsClient,
  sortFeaturedFirst,
  filmImage,
  formatDuration,
  type BibleCitation,
  type Film,
  type FilmsClientConfig,
  type FilmStream,
} from './films'
export { verseOfTheDay, VERSE_OF_THE_DAY_COUNT, type VerseOfTheDay } from './bible/verse-of-the-day'
export {
  COMING_SOON_LANGUAGES,
  FILM_ONLY_LANGUAGES,
  groupBibleLanguages,
  pickVersionForLanguage,
  type BibleLanguage,
} from './bible/languages'
export {
  OPEN_BIBLE_HOST,
  OPEN_BIBLE_VERSIONS,
  OpenBibleClient,
  flattenInline,
  getOpenBibleVersion,
  type OpenBibleVersion,
} from './bible/open-bible'
