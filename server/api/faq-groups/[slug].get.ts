import type { FaqGroupResponse } from '#shared/types/faq'

const GROUP_SLUG_PATTERN = /^[a-z0-9-]+$/

export default defineEventHandler(async (event): Promise<FaqGroupResponse> => {
  const slug = getRouterParam(event, 'slug')
  if (!slug || !GROUP_SLUG_PATTERN.test(slug)) {
    throw createError({ statusCode: 404, statusMessage: 'FAQ group not found' })
  }

  try {
    const payload = await fetchFromBackend(event, `/faq-groups/${slug}`)
    const group = isRecord(payload) ? toFaqGroup(payload.data) : null
    if (!group) {
      throw new Error('Unexpected response shape')
    }

    return { group }
  } catch (error) {
    if (isRecord(error) && error.statusCode === 404) {
      throw createError({ statusCode: 404, statusMessage: 'FAQ group not found' })
    }
    throw toUnavailableError('FAQ group', error)
  }
})
