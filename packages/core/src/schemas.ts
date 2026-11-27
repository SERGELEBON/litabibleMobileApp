import { z } from 'zod'

/*
 * Wire schemas for the LitaBible website API (https://www.litabible.com/api).
 * Shapes were captured from the production endpoints; unknown extra fields
 * are tolerated (zod strips them) so server additions never break the app.
 */

// --- GET /api/bible/versions ------------------------------------------------

export const BibleVersionSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  language: z.string(),
  ntOnly: z.boolean().default(false),
  /** Copyright line to show with the text (versions from other providers). */
  attribution: z.string().optional(),
})
export type BibleVersion = z.infer<typeof BibleVersionSchema>

export const VersionsCatalogSchema = z.object({
  versions: z.array(BibleVersionSchema),
  languageNames: z.record(z.string(), z.string()).default({}),
  languageOrder: z.array(z.string()).default([]),
})
export type VersionsCatalog = z.infer<typeof VersionsCatalogSchema>

// --- GET /api/bible/chapter -------------------------------------------------

export const VerseSchema = z.object({
  verse: z.number().int().positive(),
  text: z.string(),
})
export type Verse = z.infer<typeof VerseSchema>

export const ChapterSchema = z.object({
  reference: z.string(),
  book: z.string(),
  chapter: z.number().int().positive(),
  verses: z.array(VerseSchema),
  translation: z.string(),
  source: z.string().optional(),
})
export type Chapter = z.infer<typeof ChapterSchema>

// --- GET /api/bible/search --------------------------------------------------

export const SearchResultSchema = z.object({
  reference: z.string(),
  text: z.string(),
  translation: z.string(),
})
export type SearchResult = z.infer<typeof SearchResultSchema>

export const SearchResponseSchema = z.object({
  results: z.array(SearchResultSchema),
  translation: z.string(),
  query: z.string(),
  error: z.string().optional(),
})
export type SearchResponse = z.infer<typeof SearchResponseSchema>

// --- GET /api/bible/audio/versions & /api/bible/audio -----------------------

export const AudioBibleSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  narrator: z.string(),
  language: z.string(),
  ntOnly: z.boolean().default(false),
  textVersionId: z.string().optional(),
})
export type AudioBible = z.infer<typeof AudioBibleSchema>

export const AudioCatalogSchema = z.object({
  audios: z.array(AudioBibleSchema),
})

export const AudioChapterSchema = z.object({
  url: z.url(),
  provider: z.string().optional(),
  audio: z.string(),
  book: z.number().int(),
  chapter: z.number().int(),
  /** Signed URLs (api.bible) expire; ISO date or epoch when provided. */
  expiresAt: z.union([z.string(), z.number()]).optional(),
})
export type AudioChapter = z.infer<typeof AudioChapterSchema>

// --- GET /api/youtube -------------------------------------------------------

export const VideoSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  published: z.string().optional(),
  description: z.string().optional(),
})
export type Video = z.infer<typeof VideoSchema>

export const VideoFeedSchema = z.object({
  channelUrl: z.string(),
  videos: z.array(VideoSchema),
  source: z.string().optional(),
})
export type VideoFeed = z.infer<typeof VideoFeedSchema>

// --- POST /api/contact ------------------------------------------------------

/** Same rules as the website's server-side validation (src/app/api/contact/route.ts). */
export const ContactInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().pipe(z.email()).pipe(z.string().max(254)),
  subject: z.string().trim().min(2).max(200),
  message: z.string().trim().min(5).max(10_000),
})
export type ContactInput = z.infer<typeof ContactInputSchema>

export const ContactResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  receivedAt: z.string().optional(),
})
export type ContactResponse = z.infer<typeof ContactResponseSchema>
