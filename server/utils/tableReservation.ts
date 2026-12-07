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
  const hasStartTime = startTime !== undefined && startTime !== ''
  const hasEndTime = endTime !== undefined && endTime !== ''
  const name = toLimitedText(body.name, 150)
  const hasPhone = body.phone !== undefined && body.phone !== null
    && (typeof body.phone !== 'string' || body.phone.trim() !== '')
  const phone = hasPhone ? toLimitedText(body.phone, 40) : null
  const email = toLimitedText(body.email, 190)
  const note = toText(body.note)

  if (
    typeof restaurantId !== 'number' || !Number.isInteger(restaurantId)
    || !isIsoDate(date) || !isGuestCount(guests, 100)
    || (hasStartTime && !isTime(startTime))
    || (hasEndTime && !isTime(endTime))
    || (hasStartTime && hasEndTime && !isTimeRange(startTime, endTime))
    || !name || (hasPhone && !phone) || !email || (note && note.length > 1000)
  ) return null

  return {
    restaurant_id: restaurantId,
    reservation_date: date,
    ...(hasStartTime ? { start_time: startTime } : {}),
    ...(hasEndTime ? { end_time: endTime } : {}),
    guests_count: guests,
    name,
    ...(phone ? { phone } : {}),
    email,
    note
  }
}
