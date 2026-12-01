import type { EventHallResponse } from '#shared/types/eventHall'

const HALL_SLUG_PATTERN = /^[a-z0-9-]+$/

export default defineEventHandler(async (event): Promise<EventHallResponse> => {
  const slug = getRouterParam(event, 'slug')
  if (!slug || !HALL_SLUG_PATTERN.test(slug)) {
    throw createError({ statusCode: 404, statusMessage: 'Event hall not found' })
  }

  try {
    const payload = await fetchFromBackend(event, `/event-halls/${slug}`)
    const hall = isRecord(payload) ? toEventHall(payload.data) : null
    if (!hall) {
      throw new Error('Unexpected response shape')
    }

    return { hall }
  } catch (error) {
    if (isRecord(error) && error.statusCode === 404) {
      throw createError({ statusCode: 404, statusMessage: 'Event hall not found' })
    }
    throw toUnavailableError('Event hall', error)
  }
})
