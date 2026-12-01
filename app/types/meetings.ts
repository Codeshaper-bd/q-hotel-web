/** Preformatted confirmation summary shown by EventReservationSubmittedModal;
 *  multi-date bookings separate their values with newlines */
export interface EventReservationDetails {
  date: string
  time: string
  guests: string | number
  venue: string
  eventType: string
  referenceId: string
}
