import type { NewsletterSubscribeResponse } from '#shared/types/newsletter'

type SubscriptionStatus = 'idle' | 'submitting' | 'success' | 'error'

/** State and submission of the footer's newsletter sign-up. */
export function useNewsletterSubscription() {
  const email = ref('')
  const status = ref<SubscriptionStatus>('idle')
  const errorMessage = ref('')

  async function subscribe() {
    if (status.value === 'submitting') return

    status.value = 'submitting'
    errorMessage.value = ''

    try {
      await $fetch<NewsletterSubscribeResponse>('/api/newsletter-subscribers', {
        method: 'POST',
        body: { email: email.value.trim() }
      })
      email.value = ''
      status.value = 'success'
    } catch (error) {
      const failure = toSubmissionFailure(error)
      // The field message is the specific one, e.g. "already subscribed"
      errorMessage.value = failure.fields.email ?? failure.message
      status.value = 'error'
    }
  }

  /** Typing a new address clears the last outcome */
  watch(email, (value) => {
    if (value && status.value !== 'submitting') status.value = 'idle'
  })

  return { email, status, errorMessage, subscribe }
}
