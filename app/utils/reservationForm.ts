/** Shared by the event and table booking flows. */

/** "2025-05-24" -> "May 24, 2025" */
export function formatReservationDate(value: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    .format(isoToDate(value))
}

/** "19:00" -> "7:00 PM" */
export function formatReservationTime(value: string): string {
  const [hours, minutes] = value.split(':')
  const period = Number(hours) >= 12 ? 'PM' : 'AM'
  const hour = Number(hours) % 12 || 12
  return `${hour}:${minutes} ${period}`
}

/** Label for a booking whose times are optional */
export function formatReservationTimeRange(startTime?: string, endTime?: string): string {
  if (startTime && endTime) return `${formatReservationTime(startTime)} – ${formatReservationTime(endTime)}`
  if (startTime) return `From ${formatReservationTime(startTime)}`
  if (endTime) return `Until ${formatReservationTime(endTime)}`
  return 'To be confirmed'
}

/** Basic shape check; the backend remains the final validator. */
export function isEmailAddress(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}
