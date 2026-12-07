const MAX_SLOTS = 20

export const EVENT_BOOKING_FIELD_NAMES: Record<string, string> = {
  event_hall_id: 'hallId',
  event_type: 'eventType',
  start_time: 'startTime',
  end_time: 'endTime',
  guests_count: 'guests'
}

function toBookingSlot(value: unknown) {
  if (!isRecord(value)) return null

  const { date, startTime, endTime, guests } = value
  const hasStartTime = startTime !== undefined && startTime !== ''
  const hasEndTime = endTime !== undefined && endTime !== ''
  if (
    !isIsoDate(date) || !isGuestCount(guests, 5000)
    || (hasStartTime && !isTime(startTime))
    || (hasEndTime && !isTime(endTime))
    || (hasStartTime && hasEndTime && !isTimeRange(startTime, endTime))
  ) return null

  return {
    date,
    ...(hasStartTime ? { start_time: startTime } : {}),
    ...(hasEndTime ? { end_time: endTime } : {}),
    guests_count: guests
  }
}

/** The backend's request body built from known fields only; null when invalid. */
export function toBackendBooking(body: unknown): Record<string, unknown> | null {
  if (!isRecord(body) || !Array.isArray(body.slots)) return null
  if (!body.slots.length || body.slots.length > MAX_SLOTS) return null

  const slots = body.slots.map(toBookingSlot)
  const eventType = toLimitedText(body.eventType, 150)
  const name = toLimitedText(body.name, 150)
  const hasPhone = body.phone !== undefined && body.phone !== null
    && (typeof body.phone !== 'string' || body.phone.trim() !== '')
  const phone = hasPhone ? toLimitedText(body.phone, 40) : null
  const email = toLimitedText(body.email, 190)
  const note = toText(body.note)

  if (
    typeof body.hallId !== 'number' || !Number.isInteger(body.hallId)
    || slots.includes(null) || !eventType || !name || (hasPhone && !phone) || !email
    || (note && note.length > 1000)
  ) return null

  return {
    event_hall_id: body.hallId,
    slots,
    event_type: eventType,
    name,
    ...(phone ? { phone } : {}),
    email,
    note
  }
}
