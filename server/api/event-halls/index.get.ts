import type { EventHallsResponse } from '#shared/types/eventHall'

export default defineEventHandler(async (event): Promise<EventHallsResponse> => {
  try {
    const payload = await fetchFromBackend(event, '/event-halls')
    if (!isRecord(payload) || !Array.isArray(payload.data)) {
      throw new Error('Unexpected response shape')
    }

    return { halls: payload.data.map(toEventHall).filter(hall => hall !== null) }
  } catch (error) {
    throw toUnavailableError('Event halls', error)
  }
})
