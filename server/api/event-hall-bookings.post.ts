import type { EventBookingResponse } from '#shared/types/eventHall'

export default defineEventHandler(async (event): Promise<EventBookingResponse> => {
  const booking = toBackendBooking(await readBody<unknown>(event))
  if (!booking) throw createInvalidFormError()

  const bookingCode = await submitBooking(event, {
    path: '/event-hall-bookings',
    body: booking,
    codeField: 'booking_code',
    fieldNames: EVENT_BOOKING_FIELD_NAMES
  })

  return { bookingCode }
})
