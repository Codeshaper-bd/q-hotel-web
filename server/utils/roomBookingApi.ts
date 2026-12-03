import type { H3Event } from 'h3'

const RELAYED_STATUSES = new Set([404, 409, 410, 422, 429])
const UPSTREAM_TIMEOUT_MS = 8000
const HOLD_TOKEN_PATTERN = /^[A-Za-z0-9_-]{8,128}$/

export function readHoldToken(event: H3Event): string {
  const token = getRouterParam(event, 'token')
  if (!token || !HOLD_TOKEN_PATTERN.test(token)) {
    throw createError({ statusCode: 404, statusMessage: 'Hold not found' })
  }
  return token
}

/**
 * Calls a room-booking endpoint on the backend and returns its `data`.
 * Statuses the booking page reacts to (rooms taken, hold expired, validation,
 * rate limit) are relayed with the backend's message and field errors; the
 * guest's details are never logged.
 */
export async function relayRoomBooking(event: H3Event, options: {
  method: 'GET' | 'POST' | 'DELETE'
  path: string
  body?: Record<string, unknown>
}): Promise<unknown> {
  const { apiBaseUrl } = useRuntimeConfig(event)
  const visitorIp = getRequestIP(event, { xForwardedFor: true })

  try {
    const payload = await $fetch<unknown>(options.path, {
      baseURL: apiBaseUrl,
      method: options.method,
      body: options.body,
      headers: { Accept: 'application/json', ...(visitorIp ? { 'X-Forwarded-For': visitorIp } : {}) },
      timeout: UPSTREAM_TIMEOUT_MS
    })
    if (options.method === 'DELETE') return null
    if (!isRecord(payload) || !isRecord(payload.data)) throw new Error('Unexpected response shape')

    return payload.data
  } catch (error) {
    const status = isRecord(error) && typeof error.statusCode === 'number' ? error.statusCode : undefined

    if (status && RELAYED_STATUSES.has(status)) {
      const upstream = isRecord(error) && isRecord(error.data) ? error.data : null
      throw createError({
        statusCode: status,
        statusMessage: toText(upstream?.message) ?? 'Request not accepted',
        data: upstream && isRecord(upstream.errors) ? { errors: toFieldErrors(upstream.errors) } : undefined
      })
    }

    console.error(`Room booking request ${options.method} ${options.path} failed with status`, status ?? 'none')
    throw createError({ statusCode: 502, statusMessage: 'Booking service unavailable' })
  }
}

function toFieldErrors(errors: Record<string, unknown>): Record<string, string> {
  const result: Record<string, string> = {}
  for (const [field, messages] of Object.entries(errors)) {
    const message = Array.isArray(messages) ? toText(messages[0]) : null
    if (message) result[field] = message
  }
  return result
}

export async function readJsonBody(event: H3Event): Promise<Record<string, unknown>> {
  const body = await readBody<unknown>(event)
  if (!isRecord(body) || Array.isArray(body)) {
    throw createError({ statusCode: 422, statusMessage: 'Please check the form and try again.' })
  }
  return body
}
