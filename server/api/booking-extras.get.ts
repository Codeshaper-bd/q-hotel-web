import type { BookingExtra, BookingExtrasResponse } from '#shared/types/roomBooking'

function toExtra(value: unknown): BookingExtra | null {
  if (!isRecord(value) || typeof value.id !== 'number') return null

  const name = toText(value.name)
  return name ? { id: value.id, name, description: toText(value.description), pricing: value.pricing === 'free' ? 'free' : 'on_request' } : null
}

export default defineEventHandler(async (event): Promise<BookingExtrasResponse> => {
  try {
    const payload = await fetchFromBackend(event, '/booking-extras')
    if (!isRecord(payload) || !Array.isArray(payload.data)) throw new Error('Unexpected response shape')

    return { extras: payload.data.map(toExtra).filter(extra => extra !== null) }
  } catch (error) {
    throw toUnavailableError('Booking extras', error)
  }
})
