import type { RoomTypesResponse } from '#shared/types/room'

export default defineEventHandler(async (event): Promise<RoomTypesResponse> => {
  try {
    const payload = await fetchFromBackend(event, `/room-types?${ROOM_TYPES_CURRENCY_QUERY}`)
    if (!isRecord(payload) || !Array.isArray(payload.data)) {
      throw new Error('Unexpected response shape')
    }

    return { rooms: payload.data.map(toRoom).filter(room => room !== null) }
  } catch (error) {
    throw toUnavailableError('Room types', error)
  }
})
