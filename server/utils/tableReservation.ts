export const TABLE_RESERVATION_FIELD_NAMES: Record<string, string> = {
  restaurant_id: 'restaurantId',
  reservation_date: 'date',
  start_time: 'startTime',
  end_time: 'endTime',
  guests_count: 'guests'
}

/** The backend's request body built from known fields only; null when invalid. */
export function toBackendReservation(body: unknown): Record<string, unknown> | null {
  if (!isRecord(body)) return null

  const { restaurantId, date, startTime, endTime, guests } = body
  const name = toLimitedText(body.name, 150)
  const phone = toLimitedText(body.phone, 40)
  const email = toLimitedText(body.email, 190)
  const note = toText(body.note)

  if (
    typeof restaurantId !== 'number' || !Number.isInteger(restaurantId)
    || !isIsoDate(date) || !isTimeRange(startTime, endTime) || !isGuestCount(guests, 100)
    || !name || !phone || !email || (note && note.length > 1000)
  ) return null

  return {
    restaurant_id: restaurantId,
    reservation_date: date,
    start_time: startTime,
    end_time: endTime,
    guests_count: guests,
    name,
    phone,
    email,
    note
  }
}
