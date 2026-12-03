<template>
  <div id="reservation-summary" class="scroll-mt-28 bg-white p-6">
    <div v-if="room.images.length" class="relative aspect-[5/3]">
      <BaseImage :src="room.images[0]?.src ?? ''" :alt="room.images[0]?.alt ?? room.name" :width="576" :height="345"
        sizes="xs:100vw lg:26rem" class="absolute inset-0" />
    </div>

    <div class="border-b border-line py-6">
      <p class="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink/50">
        <svg class="h-4 w-4 text-copper" viewBox="0 0 51 50" fill="currentColor" aria-hidden="true">
          <path v-for="(markPath, index) in qHotelLogoPaths" :key="index" :d="markPath" />
        </svg>
        Q Hotel Dhaka
      </p>
      <h2 class="mt-2 font-display text-2xl text-ink">{{ room.name }}</h2>
      <p class="mt-1 text-sm text-ink/60">Plot C-11, Block A, Sector 1, Purbachal Road, Dhaka 1229</p>
    </div>

    <div v-for="row in rows" :key="row.label" class="border-b border-line py-[18px]">
      <div class="flex items-center justify-between text-sm">
        <span class="font-medium uppercase tracking-[0.06em] text-ink">{{ row.label }}</span>
        <span class="text-base text-ink/75">{{ row.value }}</span>
      </div>
    </div>

    <h2 class="mt-8 font-display text-[28px] font-semibold text-[#0F0F10]">Price Breakdown</h2>

    <BookingBillBreakdown v-if="booking" class="mt-5" :bill="booking.bill" :payment="booking.payment" />
    <template v-else>
    <div v-for="row in rows2" :key="row.label" class="py-3">
      <div class="flex items-center justify-between text-sm">
        <span class="font-medium uppercase tracking-[0.06em] text-ink">{{ row.label }}</span>
        <span class="text-base text-ink/75">{{ row.value }}</span>
      </div>
    </div>

    <div class="border-b border-line my-6"></div>

    <div v-for="row in rows3" :key="row.label" class="py-3">
      <div class="flex items-center justify-between text-sm">
        <span class="font-medium uppercase tracking-[0.06em] text-ink">{{ row.label }}</span>
        <span class="text-base text-ink/75">{{ row.value }}</span>
      </div>
    </div>
    <div class="border-b border-line my-6"></div>
    <div class="flex justify-between items-center">
      <span class="text-[28px] font-semibold text-[#000000]">{{ totalLabel }}</span>
      <span class="text-xl font-medium text-[#0F0F10]">{{ formatMoney(totalPrice) }}</span>
    </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { Room } from '#shared/types/room'
import type { BookingCharge } from '~/types/booking'
import type { RoomBookingCreated } from '#shared/types/roomBooking'

const props = withDefaults(defineProps<{
  room: Pick<Room, 'name' | 'images' | 'bedType'>
  booking?: RoomBookingCreated
  reservationNumber: string
  checkIn: string
  checkOut: string
  nights: number
  roomsCount: number
  guestsCount: number
  roomSubtotal: number
  /** The server's tax and fee lines */
  charges?: BookingCharge[]
  totalPrice: number
  requestedExtras?: string[]
  /** "Total Paid" on the confirmation page; a failed attempt never charged
   *  anything, so that page passes a truthful label instead */
  totalLabel?: string
}>(), {
  totalLabel: 'Total Paid',
  requestedExtras: () => [],
})

const rows = computed(() => [
  { label: 'Reservation', value: props.reservationNumber },
  ...(props.booking ? [
    { label: 'Booking Status', value: bookingStatusLabel(props.booking.status) },
    { label: 'Payment Status', value: bookingStatusLabel(props.booking.payment.status) },
  ] : []),
  { label: 'Room Type', value: props.room.name },
  ...(props.room.bedType ? [{ label: 'Bed Type', value: props.room.bedType }] : []),
  { label: 'Rooms', value: String(props.roomsCount) },
  ...(props.booking ? [{ label: 'Airport Pickup', value: props.booking.airport_pickup ? 'Requested' : 'Not requested' }] : []),
  { label: 'Guests', value: props.booking ? bookingGuestLabel(props.booking.adults, props.booking.children) : `${props.guestsCount} ${props.guestsCount === 1 ? 'Guest' : 'Guests'}` },
  { label: 'Duration', value: `${props.nights} ${props.nights === 1 ? 'Night' : 'Nights'}` },
  { label: 'Check-in', value: `${formatBookingDay(props.checkIn)}, ${isoToDate(props.checkIn).getFullYear()}` },
  { label: 'Check-out', value: `${formatBookingDay(props.checkOut)}, ${isoToDate(props.checkOut).getFullYear()}` },
])

const rows2 = computed(() => [
  {
    label: `Room total (${props.nights} ${props.nights === 1 ? 'night' : 'nights'})`,
    value: formatMoney(props.roomSubtotal),
  },
  ...props.requestedExtras.map(extra => ({
    label: ROOM_REQUEST_LABELS[extra] ?? extra,
    value: 'On request',
  })),
])
const rows3 = computed(() => (props.charges ?? getBookingCharges(props.roomSubtotal)).map(charge => ({
  label: `${charge.label} (${charge.ratePercent}%)`,
  value: formatMoney(charge.amount),
})))
</script>
