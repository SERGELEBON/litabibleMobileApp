import type { z } from 'zod'
import {
  DEFAULT_API_HOST,
  DEFAULT_TIMEOUT_MS,
  INSTALLATION_HEADER_NAME,
  SDK_HEADER_NAME,
  buildSdkHeaderValue,
} from './config'

type QueryPrimitive = string | number | boolean
export type QueryParams = Record<string, QueryPrimitive | QueryPrimitive[] | undefined>

export interface ApiConfig {
  /** Host of the LitaBible website API. Defaults to `www.litabible.com`. */
  apiHost?: string
  /** Per-request timeout in ms. Defaults to 12 s (same budget as the website). */
  timeout?: number
  /** Stable per-install id, sent as `X-Litabible-Installation-Id`. */
  installationId?: string
  /** Extra headers (e.g. tracing). They can never override the SDK identity headers. */
  additionalHeaders?: Record<string, string>
  /** Injectable fetch, for tests. */
  fetch?: typeof fetch
}

export interface RequestOptions {
  params?: QueryParams
  body?: unknown
  signal?: AbortSignal
}

/**
 * Error thrown for every non-2xx response. `body` holds the decoded JSON error
 * envelope of the website (e.g. `{ error: "nt_only" }`) when there is one.
 */
export class ApiError extends Error {
  override readonly name = 'ApiError'
  constructor(
    message: string,
    readonly status: number,
    readonly url: string,
    readonly body: unknown,
  ) {
    super(message)
  }
}

/** Thrown when a 2xx payload does not match the expected schema. */
export class ApiResponseError extends Error {
  override readonly name = 'ApiResponseError'
  constructor(
    message: string,
    readonly url: string,
  ) {
    super(message)
  }
}

export class ApiTimeoutError extends Error {
  override readonly name = 'ApiTimeoutError'
  constructor(readonly timeoutMs: number) {
    super(`Request timeout after ${timeoutMs}ms`)
  }
}

/** HTTP status of an error thrown by the client, or undefined (network, timeout, validation). */
export function getHttpStatus(error: unknown): number | undefined {
  return error instanceof ApiError ? error.status : undefined
}

/** `error` field of the website's JSON error envelope, when present. */
export function getApiErrorCode(error: unknown): string | undefined {
  if (!(error instanceof ApiError)) return undefined
  const body = error.body
  if (body && typeof body === 'object' && 'error' in body) {
    const code = (body as { error: unknown }).error
    return typeof code === 'string' ? code : undefined
  }
  return undefined
}

/**
 * Lightweight fetch-based HTTP client for the LitaBible website API.
 *
 * - Every response is validated with a zod schema at the boundary.
 * - Timeouts and caller cancellation (React Query passes an AbortSignal) are
 *   both supported.
 * - Identity headers are applied last so `additionalHeaders` cannot spoof them.
 */
export class ApiClient {
  readonly baseURL: string
  readonly timeout: number
  private readonly headers: Record<string, string>
  private readonly fetchImpl: typeof fetch

  constructor(readonly config: ApiConfig = {}) {
    const host = (config.apiHost ?? DEFAULT_API_HOST).replace(/^https?:\/\//, '').replace(/\/+$/, '')
    if (!host) throw new Error('ApiClient requires a non-empty apiHost.')
    this.baseURL = `https://${host}`
    this.timeout = config.timeout ?? DEFAULT_TIMEOUT_MS
    this.fetchImpl = config.fetch ?? ((input, init) => fetch(input, init))
    this.headers = {
      Accept: 'application/json',
      ...config.additionalHeaders,
      [SDK_HEADER_NAME]: buildSdkHeaderValue(),
      ...(config.installationId ? { [INSTALLATION_HEADER_NAME]: config.installationId } : {}),
    }
  }

  buildURL(path: string, params?: QueryParams): string {
    const search: string[] = []
    for (const [key, value] of Object.entries(params ?? {})) {
      if (value === undefined) continue
      const values = Array.isArray(value) ? value : [value]
      for (const v of values) {
        search.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`)
      }
    }
    return `${this.baseURL}${path}${search.length ? `?${search.join('&')}` : ''}`
  }

  get<S extends z.ZodType>(path: string, schema: S, options: RequestOptions = {}): Promise<z.infer<S>> {
    return this.request('GET', path, schema, options)
  }

  post<S extends z.ZodType>(path: string, schema: S, options: RequestOptions = {}): Promise<z.infer<S>> {
    return this.request('POST', path, schema, options)
  }

  private async request<S extends z.ZodType>(
    method: 'GET' | 'POST',
    path: string,
    schema: S,
    { params, body, signal }: RequestOptions,
  ): Promise<z.infer<S>> {
    const url = this.buildURL(path, params)
    const controller = new AbortController()
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, this.timeout)
    const onCallerAbort = () => controller.abort()
    if (signal) {
      if (signal.aborted) controller.abort()
      else signal.addEventListener('abort', onCallerAbort)
    }

    try {
      const headers: Record<string, string> = { ...this.headers }
      if (body !== undefined) headers['Content-Type'] = 'application/json'

      const response = await this.fetchImpl(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      })

      const text = await response.text()
      const json = parseJson(text)

      if (!response.ok) {
        throw new ApiError(errorMessage(json, response.status), response.status, url, json)
      }

      const parsed = schema.safeParse(json)
      if (!parsed.success) {
        throw new ApiResponseError(`Unexpected response from ${path}: ${parsed.error.message}`, url)
      }
      return parsed.data
    } catch (error) {
      if (timedOut) throw new ApiTimeoutError(this.timeout)
      throw error
    } finally {
      clearTimeout(timer)
      signal?.removeEventListener('abort', onCallerAbort)
    }
  }
}

function parseJson(text: string): unknown {
  if (!text) return undefined
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function errorMessage(body: unknown, status: number): string {
  if (body && typeof body === 'object' && 'error' in body) {
    const e = (body as { error: unknown }).error
    if (typeof e === 'string' && e) return e
  }
  return `Request failed with status ${status}`
}
