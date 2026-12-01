import type { FieldErrors } from '#shared/types/form'

/** What to tell the visitor when a submitted form is not accepted */
export function toSubmissionFailure(error: unknown): { message: string, fields: FieldErrors } {
  const failure = error as { statusCode?: number, data?: { data?: { errors?: FieldErrors } } }

  if (failure.statusCode === 422) {
    return { message: 'Please check the form and try again.', fields: failure.data?.data?.errors ?? {} }
  }
  if (failure.statusCode === 429) {
    return { message: 'Too many requests. Please wait a minute and try again.', fields: {} }
  }
  return { message: 'We could not send your request. Please try again or call us.', fields: {} }
}
