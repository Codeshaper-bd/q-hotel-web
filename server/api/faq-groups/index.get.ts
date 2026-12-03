import type { FaqGroupsResponse } from '#shared/types/faq'

export default defineEventHandler(async (event): Promise<FaqGroupsResponse> => {
  try {
    const payload = await fetchFromBackend(event, '/faq-groups')
    if (!isRecord(payload) || !Array.isArray(payload.data)) {
      throw new Error('Unexpected response shape')
    }

    return {
      groups: payload.data
        .map(toFaqGroup)
        .filter(group => group !== null)
        .filter(group => group.faqs.length > 0)
    }
  } catch (error) {
    throw toUnavailableError('FAQ groups', error)
  }
})
