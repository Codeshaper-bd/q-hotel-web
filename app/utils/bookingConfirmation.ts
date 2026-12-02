import type { BackendPrice, RoomBookingBill, RoomBookingCreated } from '#shared/types/roomBooking'
import type { BookingFlight, BookingRoomRequests, GuestDetails } from '~/types/booking'
import type { Room } from '#shared/types/room'

export function bookingStatusLabel(status: string): string {
  return status.replace(/_/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase())
}

export function bookingGuestLabel(adults: number, children: number): string {
  return `${adults} ${adults === 1 ? 'Adult' : 'Adults'}${children ? `, ${children} ${children === 1 ? 'Child' : 'Children'}` : ''}`
}

export function bookingTimestampLabel(value: string | null): string {
  if (!value) return '—'
  return new Date(value).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Dhaka',
  })
}

/** Adapt API field names for existing read-only recaps; never substitute checkout or catalog values. */
export function bookingConfirmationView(booking: RoomBookingCreated) {
  const room: Pick<Room, 'name' | 'images' | 'bedType'> = {
    name: booking.room_type.name,
    images: booking.room_type.image_url ? [{ src: booking.room_type.image_url, alt: booking.room_type.name }] : [],
    bedType: null,
  }
  const guest: GuestDetails = {
    firstName: booking.guest.first_name, lastName: booking.guest.last_name,
    email: booking.guest.email, phone: booking.guest.phone, phoneCountryCode: '',
    country: booking.guest.country.name, note: booking.requests.note ?? '',
  }
  const roomRequests: BookingRoomRequests = {
    smokingPreference: booking.requests.smoking_preference,
    additionalRequests: [
      ...(booking.requests.needs_accessible_room ? ['accessible_room'] : []),
      ...(booking.requests.early_check_in_time ? ['early_check_in'] : []),
    ],
    roomExtras: [...booking.rooms].sort((a, b) => a.position - b.position).map(room => room.extras.map(extra => extra.name)),
    earlyCheckInTime: booking.requests.early_check_in_time ?? '',
    specialRequest: booking.requests.note ?? '',
  }
  const pickup = booking.airport_pickup
  const flight: BookingFlight | undefined = pickup ? {
    airline: pickup.airline ?? '', flightNumber: pickup.flight_number ?? '',
    arrivalDate: pickup.arrival_date ?? '', arrivalTime: pickup.arrival_time ?? '',
  } : undefined
  return { room, guest, roomRequests, flight, guestsCount: booking.adults + booking.children }
}

export interface BookingBillLine {
  label: string
  price: BackendPrice
  discount?: boolean
  description?: string
}

/** Retain every amount sent by the server, including rounding and per-room extra fees. */
export function bookingBillLines(bill: RoomBookingBill): BookingBillLine[] {
  return [
    { label: 'Nightly rate per room', price: bill.nightly_rate },
    { label: `Room total (${bill.nights} ${bill.nights === 1 ? 'night' : 'nights'}, ${bill.rooms_count} ${bill.rooms_count === 1 ? 'room' : 'rooms'})`, price: bill.room_total },
    ...bill.discounts.map(discount => ({ label: discount.name, price: discount.amount, discount: true })),
    ...(bill.discounts.length ? [{ label: 'Discount total', price: bill.discount_total, discount: true }] : []),
    ...bill.extras.map(extra => ({
      label: `Room ${extra.room} · ${extra.name}`, price: extra.amount,
      description: extra.fee_pending ? 'Fees may apply' : extra.pricing === 'free' ? 'Free' : undefined,
    })),
    ...(bill.extras.length ? [{ label: 'Extras total', price: bill.extras_total }] : []),
    { label: 'Subtotal', price: bill.subtotal },
    ...bill.taxes.map(tax => ({ label: `${tax.name} (${tax.rate}%)`, price: tax.amount })),
    { label: 'Tax total', price: bill.tax_total },
  ]
}
