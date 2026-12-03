/**
 * Single source of truth for what a stay costs, so checkout, confirmation and
 * the failure page can never disagree. Rates are the catalog's USD figures;
 * every charge is applied to the room subtotal. A PMS/gateway integration
 * replaces this with server-calculated prices.
 */
import type { BookingCharge, BookingPrice } from '~/types/booking'

const CHARGE_RATES = [
  { label: 'City Tax', ratePercent: 1.5 },
  { label: 'VAT', ratePercent: 15 },
  { label: 'Service Charge', ratePercent: 12.5 },
] as const

/** Add-ons a guest can ask for; the hotel prices them, so none is in the total */
export const ROOM_REQUEST_LABELS: Record<string, string> = {
  rollaway_bed: 'Rollaway Bed',
  baby_crib: 'Baby Crib',
  early_check_in: 'Early Check-In',
  accessible_room: 'Accessible Room Features',
}

function roundToCents(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100
}

export function getBookingCharges(roomSubtotal: number): BookingCharge[] {
  return CHARGE_RATES.map(charge => ({
    ...charge,
    amount: roundToCents(roomSubtotal * (charge.ratePercent / 100)),
  }))
}

export function calculateBookingPrice(nightlyRate: number, nights: number, roomsCount: number): BookingPrice {
  const roomSubtotal = nightlyRate * nights * roomsCount
  const taxes = roundToCents(
    getBookingCharges(roomSubtotal).reduce((sum, charge) => sum + charge.amount, 0),
  )

  return { roomSubtotal, taxes, totalPrice: roundToCents(roomSubtotal + taxes) }
}

/** "$96.75" in the visitor's currency (see useCurrency); `whole` drops ".00" */
export function formatMoney(amount: number, options: { whole?: boolean } = {}): string {
  return useCurrencyState().format(amount, options)
}
