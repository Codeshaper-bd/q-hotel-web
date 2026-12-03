import type { ContactMessageResponse } from '#shared/types/contact'

export default defineEventHandler(async (event): Promise<ContactMessageResponse> => {
  const message = toBackendContactMessage(await readBody<unknown>(event))
  if (!message) throw createInvalidFormError()

  await forwardSubmission(event, {
    path: '/contact-messages',
    body: message,
    fieldNames: { country_id: 'countryId' },
    readResult: data => (typeof data.id === 'number' ? data.id : null)
  })

  return { isReceived: true }
})
