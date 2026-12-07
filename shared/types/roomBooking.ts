export interface BookingExtra {
  id: number
  name: string
  description: string | null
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

export interface RoomBookingExtra {
  name: string
  pricing: 'free' | 'on_request'
  fee_pending: boolean
  amount: BackendPrice
}

export interface RoomBookingBill {
  nights: number
  rooms_count: number
  nightly_rate: BackendPrice
  room_total: BackendPrice
  discounts: { name: string, type: string, value: number, amount: BackendPrice }[]
  discount_total: BackendPrice
  extras: (RoomBookingExtra & { room: number })[]
  fees_may_apply: boolean
  extras_total: BackendPrice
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

export interface RoomBookingLookup {
  booking_code: string
  email: string
  currency?: string
}

export interface RoomBookingCodeLookup {
  booking_code: string
  email?: string
  currency?: string
}

export interface RoomBookingCreated {
  booking_code: string
  status: string
  confirmed_at: string | null
  cancelled_at: string | null
  status_history: { status: string, at: string | null }[]
  room_type: { id: number, slug: string, name: string, image_url: string | null }
  check_in: string
  check_out: string
  nights: number
  rooms_count: number
  adults: number
  children: number
  guest: {
    first_name: string
    last_name: string
    email: string
    phone: string
    country: { id: number, name: string }
  }
  requests: {
    smoking_preference: 'non_smoking' | 'smoking'
    needs_accessible_room: boolean
    early_check_in_time: string | null
    note: string | null
  }
  airport_pickup: {
    airline: string | null
    flight_number: string | null
    arrival_date: string | null
    arrival_time: string | null
  } | null
  rooms: { position: number, room_number: string | null, extras: RoomBookingExtra[] }[]
  bill: RoomBookingBill
  payment: {
    status: string
    paid: BackendPrice
    due: BackendPrice
    payments: {
      type: string
      method: string
      method_label: string
      amount: BackendPrice
      paid_at: string
    }[]
  }
  created_at: string
}
