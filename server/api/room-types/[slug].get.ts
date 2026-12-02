import type { RoomTypeResponse } from '#shared/types/room'

const ROOM_SLUG_PATTERN = /^[a-z0-9-]+$/

export default defineEventHandler(async (event): Promise<RoomTypeResponse> => {
  const slug = getRouterParam(event, 'slug')
  if (!slug || !ROOM_SLUG_PATTERN.test(slug)) {
    throw createError({ statusCode: 404, statusMessage: 'Room type not found' })
  }

  try {
    const requested = toCurrencyCode(getQuery(event).currency)
    // An unknown currency (422) is priced in USD instead
    const payload = await fetchFromBackend(event, `/room-types/${slug}?currency=${requested}`).catch((error) => {
      if (requested !== 'USD' && isRecord(error) && error.statusCode === 422) {
        return fetchFromBackend(event, `/room-types/${slug}?currency=USD`)
      }
      throw error
    })
    const room = isRecord(payload) ? toRoom(payload.data) : null
    if (!room) {
      throw new Error('Unexpected response shape')
    }

    return { room }
  } catch (error) {
    if (isRecord(error) && error.statusCode === 404) {
      throw createError({ statusCode: 404, statusMessage: 'Room type not found' })
    }
    throw toUnavailableError('Room type', error)
  }
})
