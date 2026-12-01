import type { TableReservationResponse } from '#shared/types/restaurant'

export default defineEventHandler(async (event): Promise<TableReservationResponse> => {
  const reservation = toBackendReservation(await readBody<unknown>(event))
  if (!reservation) throw createInvalidFormError()

  const reservationCode = await submitBooking(event, {
    path: '/restaurant-reservations',
    body: reservation,
    codeField: 'reservation_code',
    fieldNames: TABLE_RESERVATION_FIELD_NAMES
  })

  return { reservationCode }
})
