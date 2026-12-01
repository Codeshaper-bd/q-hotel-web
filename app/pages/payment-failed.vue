<template>
  <div>
    <PaymentFailedBanner :try-again-href="tryAgainHref" />

    <BaseSection v-if="room" container-size="xl" tone="paper" spacing="md">
      <div class="lg:grid lg:grid-cols-[1fr_26rem] lg:items-start lg:gap-8">
        <PaymentFailedDetails
          :room="room"
          :guest="guest"
          :check-in="checkIn"
          :check-out="checkOut"
          :nights="nights"
          :guests-count="guestsCount"
          :total-price="totalPrice"
          :room-requests="roomRequests"
          :failure-reason="failureReason"
          :attempted-at-label="attemptedAtLabel"
        />

        <div class="mt-8 lg:mt-0">
          <BookingConfirmationCard
            :room="room"
            :reservation-number="attemptReference"
            :check-in="checkIn"
            :check-out="checkOut"
            :nights="nights"
            :rooms-count="roomsCount"
            :guests-count="guestsCount"
            :room-subtotal="roomSubtotal"
            :total-price="totalPrice"
            :requested-extras="roomRequests.additionalRequests"
            total-label="Total Amount"
          />
        </div>
      </div>
    </BaseSection>
    <BaseSection v-else container-size="xl" tone="paper" spacing="md">
      <BaseEmptyState description="The room details for this booking are not available right now.">
        <BaseArrowCta to="/rooms" variant="gold">
          View Rooms
        </BaseArrowCta>
      </BaseEmptyState>
    </BaseSection>

    <BaseSection container-size="xl" tone="paper" spacing="md">
      <PaymentFailedActions :try-again-href="tryAgainHref" />
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
import type { BookingRoomRequests, GuestDetails, PaymentFailure } from '~/types/booking'

useHead({
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
})
useSeoMetaData({
  title: 'Payment Unsuccessful',
  description: 'We could not complete your payment at Q Hotel Dhaka. No amount has been charged.',
  path: '/payment-failed',
})

const rooms = await useRoomTypes()
const failure = useState<PaymentFailure | null>('payment-failure', () => null)

// Same fallback philosophy as /booking-confirmed: a direct visit (a shared
// link, a bookmark) still renders a coherent page
const FALLBACK_GUEST: GuestDetails = {
  firstName: 'Guest',
  lastName: '',
  email: 'guest@example.com',
  phoneCountryCode: '+880',
  phone: '',
  country: 'Bangladesh',
  note: '',
}

const DEFAULT_ROOM_REQUESTS: BookingRoomRequests = {
  smokingPreference: 'non_smoking',
  additionalRequests: [],
  earlyCheckInTime: '',
  specialRequest: '',
}

const fallbackCheckIn = todayIsoDate()
const fallbackReference = `QH-${fallbackCheckIn.replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`

const room = computed(() => rooms.value.find(candidate => candidate.id === failure.value?.roomId) ?? rooms.value[0])
const guest = computed(() => failure.value?.guest ?? FALLBACK_GUEST)
const attemptReference = computed(() => failure.value?.attemptReference ?? fallbackReference)
const checkIn = computed(() => failure.value?.checkIn ?? fallbackCheckIn)
const checkOut = computed(() => failure.value?.checkOut ?? addDaysIso(fallbackCheckIn, 1))
const nights = computed(() => Math.max(1, nightsBetween(checkIn.value, checkOut.value)))
const roomsCount = computed(() => failure.value?.roomsCount ?? 1)
const guestsCount = computed(() => failure.value?.guestsCount ?? 2)
const fallbackPrice = computed(() => calculateBookingPrice(room.value?.nightlyRateUsd ?? 0, nights.value, roomsCount.value))
const roomSubtotal = computed(() => failure.value?.roomSubtotal ?? fallbackPrice.value.roomSubtotal)
const totalPrice = computed(() => failure.value?.totalPrice ?? fallbackPrice.value.totalPrice)
const roomRequests = computed(() => failure.value?.roomRequests ?? DEFAULT_ROOM_REQUESTS)
const failureReason = computed(() => failure.value?.failureReason ?? 'Payment was declined by your bank.')

const tryAgainHref = computed(() => toBookingHref(room.value?.id ?? '', failure.value && {
  checkIn: failure.value.checkIn,
  checkOut: failure.value.checkOut,
  rooms: failure.value.roomsCount,
  adults: failure.value.guestsCount,
  children: 0,
  promoCode: '',
}))

const attemptedAtLabel = computed(() => {
  const attemptedAt = failure.value?.attemptedAt ? new Date(failure.value.attemptedAt) : new Date()
  const datePart = attemptedAt.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
  const timePart = attemptedAt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  return `${datePart} • ${timePart}`
})
</script>
