import type { H3Event } from 'h3'
import type { RoomBookingLookup } from '#shared/types/roomBooking'

/** Forward only the public lookup fields. The backend verifies the booking/email pair. */
export async function readRoomBookingLookupBody(event: H3Event): Promise<RoomBookingLookup> {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const body = await readJsonBody(event)
  const booking_code = typeof body.booking_code === 'string' ? body.booking_code.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim() : ''
  const currency = typeof body.currency === 'string' ? body.currency.trim().toUpperCase() : undefined
  if (!booking_code || booking_code.length > 20 || !email || email.length > 190 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || (body.currency != null && (!currency || !/^[A-Z]{3}$/.test(currency)))) {
    throw createError({ statusCode: 422, statusMessage: 'Please check your booking code, email and currency.' })
  }
  return { booking_code, email, ...(currency ? { currency } : {}) }
}
