import type { H3Event } from 'h3'

const UPSTREAM_TIMEOUT_MS = 5000

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** GET from the backend API. The payload is unknown until the caller validates it. */
export function fetchFromBackend(event: H3Event, path: string): Promise<unknown> {
  const { apiBaseUrl } = useRuntimeConfig(event)

  return $fetch<unknown>(path, {
    baseURL: apiBaseUrl,
    headers: { Accept: 'application/json' },
    timeout: UPSTREAM_TIMEOUT_MS
  })
}

/** Logs the upstream failure and returns an error that is safe for the browser. */
export function toUnavailableError(resource: string, error: unknown) {
  console.error(`${resource} request failed:`, error instanceof Error ? error.message : error)
  return createError({ statusCode: 502, statusMessage: `${resource} unavailable` })
}
