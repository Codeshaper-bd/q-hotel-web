import type { H3Event } from 'h3'
import type { RoomBookingCodeLookup, RoomBookingLookup } from '#shared/types/roomBooking'

/** Forward only public lookup fields; invoice requests still require email verification. */
export function readRoomBookingLookupBody(event: H3Event): Promise<RoomBookingLookup>
export function readRoomBookingLookupBody(event: H3Event, options: { requireEmail: false }): Promise<RoomBookingCodeLookup>
export async function readRoomBookingLookupBody(
  event: H3Event,
  options: { requireEmail?: boolean } = {}
): Promise<RoomBookingLookup | RoomBookingCodeLookup> {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const body = await readJsonBody(event)
  const booking_code = typeof body.booking_code === 'string' ? body.booking_code.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim() : ''
  const currency = typeof body.currency === 'string' ? body.currency.trim().toUpperCase() : undefined
  const requireEmail = options.requireEmail ?? true
  const invalidEmail = (body.email != null && typeof body.email !== 'string')
    || (requireEmail && !email)
    || email.length > 190
    || (email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  if (!booking_code || booking_code.length > 20 || invalidEmail
    || (body.currency != null && (!currency || !/^[A-Z]{3}$/.test(currency)))) {
    throw createError({
      statusCode: 422,
      statusMessage: requireEmail
        ? 'Please check your booking code, email and currency.'
        : 'Please check your booking code and currency.'
    })
  }

  if (requireEmail) {
    return { booking_code, email, ...(currency ? { currency } : {}) }
  }
  return { booking_code, ...(email ? { email } : {}), ...(currency ? { currency } : {}) }
}
