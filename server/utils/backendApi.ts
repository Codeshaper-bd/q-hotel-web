import type { H3Event } from 'h3'

const UPSTREAM_TIMEOUT_MS = 5000

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function replaceLegacyBrandName(value: unknown): unknown {
  // Admin content may still say "Q Hotel Dhaka" or "Q Hotel"; the brand is "Q Dhaka"
  if (typeof value === 'string') return value.replace(/Q Hotel(?: Dhaka)?/g, 'Q Dhaka')
  if (Array.isArray(value)) return value.map(replaceLegacyBrandName)
  if (isRecord(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, replaceLegacyBrandName(entry)])
    )
  }

  return value
}

/** GET from the backend API. The payload is unknown until the caller validates it. */
export function fetchFromBackend(event: H3Event, path: string): Promise<unknown> {
  const { apiBaseUrl } = useRuntimeConfig(event)

  return $fetch<unknown>(path, {
    baseURL: apiBaseUrl,
    headers: { Accept: 'application/json' },
    timeout: UPSTREAM_TIMEOUT_MS
  }).then(replaceLegacyBrandName)
}

/** Logs the upstream failure and returns an error that is safe for the browser. */
export function toUnavailableError(resource: string, error: unknown) {
  console.error(`${resource} request failed:`, error instanceof Error ? error.message : error)
  return createError({ statusCode: 502, statusMessage: `${resource} unavailable` })
}

/** The trimmed string, or null when empty or not a string. */
export function toText(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

/** An absolute http(s) URL, or null. */
export function toHttpUrl(value: unknown): string | null {
  return typeof value === 'string' && /^https?:\/\//.test(value) ? value : null
}

/** POST to the backend API on a visitor's behalf. */
export function postToBackend(event: H3Event, path: string, body: Record<string, unknown>): Promise<unknown> {
  const { apiBaseUrl } = useRuntimeConfig(event)
  const visitorIp = getRequestIP(event, { xForwardedFor: true })

  return $fetch<unknown>(path, {
    baseURL: apiBaseUrl,
    method: 'POST',
    body,
    // Lets the backend rate-limit per visitor once it trusts this proxy
    headers: { Accept: 'application/json', ...(visitorIp ? { 'X-Forwarded-For': visitorIp } : {}) },
    timeout: UPSTREAM_TIMEOUT_MS
  })
}
