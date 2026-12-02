export interface BookingExtra {
  id: number
  name: string
  /** on_request shows as "Fees may apply" */
  pricing: 'free' | 'on_request'
}

export interface BookingExtrasResponse {
  extras: BookingExtra[]
}

/** Amount in the requested currency (USD unless the visitor picked another) */
export interface BackendPrice {
  amount: number
  currency: string
  base_amount: number
  base_currency: string
}

export interface RoomHold {
  hold_token: string
  room_type: { id: number, slug: string, name: string }
  check_in: string
  check_out: string
  rooms_count: number
  adults: number
  children: number
  expires_at: string
  /** Seconds left when the hold was read */
  expires_in: number
  hold_minutes: number
}

export interface RoomBookingBill {
  nights: number
  rooms_count: number
  nightly_rate: BackendPrice
  room_total: BackendPrice
  discounts: { name: string, type: string, value: number, amount: BackendPrice }[]
  discount_total: BackendPrice
  extras: { room: number, name: string, pricing: 'free' | 'on_request', amount: BackendPrice }[]
  fees_may_apply: boolean
  subtotal: BackendPrice
  taxes: { name: string, rate: number, amount: BackendPrice }[]
  tax_total: BackendPrice
  total: BackendPrice
}

export interface RoomBookingQuote {
  available: boolean
  free_rooms: number
  bill: RoomBookingBill
}

export interface RoomBookingCreated {
  booking_code: string
  status: string
  check_in: string
  check_out: string
  adults: number
  children: number
  guest: { first_name: string, last_name: string, email: string, phone: string }
  bill: RoomBookingBill
  created_at: string
}
