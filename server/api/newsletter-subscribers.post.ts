import type { NewsletterSubscribeResponse } from '#shared/types/newsletter'

export default defineEventHandler(async (event): Promise<NewsletterSubscribeResponse> => {
  const body = await readBody<unknown>(event)
  const email = isRecord(body) ? toLimitedText(body.email, 190) : null
  if (!email) throw createInvalidFormError({ email: 'Enter your email address.' })

  // 201 for a new address, 200 for one that had unsubscribed: both succeed
  await forwardSubmission(event, {
    path: '/newsletter-subscribers',
    body: { email },
    fieldNames: {},
    readResult: data => toText(data.email)
  })

  return { isSubscribed: true }
})
