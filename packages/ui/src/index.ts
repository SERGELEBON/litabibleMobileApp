// @litabible/ui — React Native components. Mirrors YouVersion `platform-react-ui`.
export { ThemeProvider, useTheme, type ColorSchemePreference, type Theme } from './theme/ThemeProvider'
export * from './theme/tokens'
export { I18nProvider, capitalizeFirst, formatLongDate, formatMonthYear, translate, useT, type TranslateFn } from './i18n/I18nProvider'
export { LOCALES as LOCALE_OPTIONS } from './i18n/site-dictionaries'

export * from './components/primitives'
export * from './components/states'
export { ChapterView, ChapterHeading, type ChapterViewProps } from './components/bible/ChapterView'
export { VerseActionBar, type VerseActionBarProps } from './components/bible/VerseActionBar'
export { BookPicker, ChapterGrid, type BookPickerProps } from './components/bible/BookPicker'
export { VersionList, type VersionListProps } from './components/bible/VersionList'
export { VerseShareCard, type ShareBackground, type VerseShareCardProps } from './components/bible/VerseShareCard'
export { AudioPlayerBar, type AudioPlayerBarProps } from './components/bible/AudioPlayerBar'
export { DayCard, LiturgicalBadge, MonthCalendar } from './components/plan'
export { VideoCard } from './components/media'
export { EpisodeRow, FilmCard } from './components/films'

// Static website content (About pages, contact details)
export { aproposSections, getSection, type FaqItem, type TextSection } from './content/litabible-content'
export { contactInfo, contactSubjects } from './content/contact'
