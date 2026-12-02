export interface BookingSearchQuery {
  /** ISO date (YYYY-MM-DD) */
  checkIn: string
  /** ISO date (YYYY-MM-DD) */
  checkOut: string
  rooms: number
  adults: number
  children: number
  /** Corporate/promotional code, empty when not used */
  promoCode: string
}

export interface GuestDetails {
  firstName: string
  lastName: string
  email: string
  phoneCountryCode: string
  phone: string
  country: string
  note: string
}

export interface BookingRoomRequests {
  smokingPreference: 'non_smoking' | 'smoking'
  /** Requests that apply to the whole booking (early check in, accessible room) plus, for older data, every extra */
  additionalRequests: string[]
  /** Extra names picked for each room, in room order (Room 1 first) */
  roomExtras?: string[][]
  earlyCheckInTime: string
  specialRequest: string
}

/** One tax or fee line on top of the room subtotal */
export interface BookingCharge {
  label: string
  ratePercent: number
  amount: number
}

export interface BookingPrice {
  roomSubtotal: number
  /** Sum of every charge */
  taxes: number
  totalPrice: number
}

/**
 * A completed checkout, handed from /booking to /booking-confirmed.
 * Static/local only — no PMS or payment gateway sits behind it yet.
 */
export interface BookingConfirmation {
  reservationNumber: string
  roomId: string
  guest: GuestDetails
  paymentMethod: 'pay_now' | 'pay_at_property'
  roomRequests: BookingRoomRequests
  checkIn: string
  checkOut: string
  roomsCount: number
  guestsCount: number
  roomSubtotal: number
  taxes: number
  totalPrice: number
  /** Code of the currency every amount here is in, e.g. "BDT" */
  currency?: string
  /** The server's tax and fee lines; absent only for older, local-only data */
  charges?: BookingCharge[]
  /** Set when the guest asked for an airport pickup */
  flight?: BookingFlight
  confirmedAt: string
}

export interface BookingFlight {
  airline: string
  flightNumber: string
  /** ISO date */
  arrivalDate: string
  /** HH:MM */
  arrivalTime: string
}

/**
 * A declined/cancelled checkout attempt, handed from /booking to
 * /payment-failed. Same shape as BookingConfirmation plus the failure
 * context; a real gateway integration will populate `failureReason`.
 */
export interface PaymentFailure {
  attemptReference: string
  roomId: string
  guest: GuestDetails
  checkIn: string
  checkOut: string
  roomsCount: number
  guestsCount: number
  roomSubtotal: number
  taxes: number
  totalPrice: number
  roomRequests?: BookingRoomRequests
  attemptedAt: string
  failureReason: string
}
