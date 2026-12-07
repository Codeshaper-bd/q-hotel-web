import type { H3Event } from 'h3'
import type { FieldErrors } from '#shared/types/form'

const INVALID_FORM_MESSAGE = 'Please check the form and try again.'
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

export function toLimitedText(value: unknown, maxLength: number): string | null {
  const text = toText(value)
  return text && text.length <= maxLength ? text : null
}

export function isIsoDate(value: unknown): value is string {
  return typeof value === 'string' && DATE_PATTERN.test(value)
}

export function isTime(value: unknown): value is string {
  return typeof value === 'string' && TIME_PATTERN.test(value)
}

/** A start and end time, in order */
export function isTimeRange(start: unknown, end: unknown): boolean {
  return isTime(start) && isTime(end) && end > start
}

export function isGuestCount(value: unknown, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= max
}

/** The backend's validation errors, renamed to the site's request fields. */
function toFieldErrors(payload: unknown, fieldNames: Record<string, string>): FieldErrors {
  if (!isRecord(payload) || !isRecord(payload.errors)) return {}

  const errors: FieldErrors = {}
  for (const [field, messages] of Object.entries(payload.errors)) {
    const message = Array.isArray(messages) ? toText(messages[0]) : null
    if (message) {
      errors[field.split('.').map(part => fieldNames[part] ?? part).join('.')] = message
    }
  }
  return errors
}

export function createInvalidFormError(errors?: FieldErrors) {
  return createError({
    statusCode: 422,
    statusMessage: INVALID_FORM_MESSAGE,
    data: errors ? { errors } : undefined
  })
}

/**
 * Forwards a visitor's form to the backend and returns what `readResult` finds
 * in the created record. Failures become errors that are safe for the browser.
 */
export async function forwardSubmission<T>(event: H3Event, options: {
  path: string
  body: Record<string, unknown>
  /** Backend field names that differ from the site's request fields */
  fieldNames: Record<string, string>
  /** Null when the response does not confirm the submission */
  readResult: (data: Record<string, unknown>) => T | null
}): Promise<T> {
  try {
    const payload = await postToBackend(event, options.path, options.body)
    const result = isRecord(payload) && isRecord(payload.data)
      ? options.readResult(payload.data)
      : null
    if (result === null) {
      throw new Error('Unexpected response shape')
    }

    setResponseStatus(event, 201)
    return result
  } catch (error) {
    const status = isRecord(error) ? error.statusCode : undefined

    if (status === 422) {
      throw createInvalidFormError(toFieldErrors(isRecord(error) ? error.data : null, options.fieldNames))
    }
    if (status === 429) {
      throw createError({ statusCode: 429, statusMessage: 'Too many requests' })
    }
    // Only the status is logged: the error may carry the visitor's details
    console.error(`Submission to ${options.path} failed with status`, status ?? 'none')
    throw createError({ statusCode: 502, statusMessage: 'Submission unavailable' })
  }
}

/** Submits a booking and returns the code the backend issues for the guest. */
export function submitBooking(event: H3Event, options: {
  path: string
  body: Record<string, unknown>
  /** Response field holding the code shown to the guest */
  codeField: string
  fieldNames: Record<string, string>
}): Promise<string> {
  const { codeField, ...submission } = options
  return forwardSubmission(event, { ...submission, readResult: data => toText(data[codeField]) })
}
