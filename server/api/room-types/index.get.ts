import type { RoomTypesResponse } from '#shared/types/room'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function toCount(value: unknown, min: number, max: number): number | null {
  const parsed = Number(Array.isArray(value) ? value[0] : value)
  return Number.isInteger(parsed) && parsed >= min && parsed <= max ? parsed : null
}

/** Search params the backend understands; empty when there is no valid stay. */
function toSearchParams(query: Record<string, unknown>): string {
  const checkIn = String(query.checkIn ?? '')
  const checkOut = String(query.checkOut ?? '')
  if (!ISO_DATE.test(checkIn) || !ISO_DATE.test(checkOut)) return ''

  const params = new URLSearchParams({ check_in: checkIn, check_out: checkOut })
  const rooms = toCount(query.rooms, 1, 10)
  const adults = toCount(query.adults, 1, 100)
  const children = toCount(query.children, 0, 100)
  if (rooms) params.set('rooms', String(rooms))
  if (adults) params.set('adults', String(adults))
  if (children !== null) params.set('children', String(children))

  return params.toString()
}

export default defineEventHandler(async (event): Promise<RoomTypesResponse> => {
  const search = toSearchParams(getQuery(event))

  try {
    const payload = await fetchFromBackend(
      event,
      `/room-types?${ROOM_TYPES_CURRENCY_QUERY}${search ? `&${search}` : ''}`
    )
    if (!isRecord(payload) || !Array.isArray(payload.data)) {
      throw new Error('Unexpected response shape')
    }

    return { rooms: payload.data.map(toRoom).filter(room => room !== null) }
  } catch (error) {
    // The backend rejects impossible searches (past dates, stays over 30
    // nights) with 422: nothing can match, which is not an outage
    const status = isRecord(error) ? (error.statusCode ?? error.status) : undefined
    if (search && status === 422) return { rooms: [] }

    throw toUnavailableError('Room types', error)
  }
})
