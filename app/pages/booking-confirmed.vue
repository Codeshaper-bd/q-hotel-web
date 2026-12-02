<template>
  <div v-if="confirmation && view">
    <BookingConfirmedBanner
      :guest-first-name="confirmation.guest.first_name"
      :guest-email="confirmation.guest.email"
      :reservation-number="confirmation.booking_code"
      :status="confirmation.status"
      :downloading-invoice="downloadingInvoice"
      :invoice-error="invoiceError"
      @download-invoice="downloadInvoice"
    />
    <BaseSection container-size="xl" tone="paper" spacing="md">
      <div class="lg:grid lg:grid-cols-[1fr_26rem] lg:items-start lg:gap-8">
        <BookingConfirmationDetails
          :booking="confirmation"
          :room="view.room"
          :guest="view.guest"
          :check-in="confirmation.check_in"
          :check-out="confirmation.check_out"
          :nights="confirmation.nights"
          :guests-count="view.guestsCount"
          :room-requests="view.roomRequests"
          :flight="view.flight"
        />
        <div class="mt-8 lg:mt-0">
          <BookingConfirmationCard
            :room="view.room"
            :reservation-number="confirmation.booking_code"
            :check-in="confirmation.check_in"
            :check-out="confirmation.check_out"
            :nights="confirmation.nights"
            :rooms-count="confirmation.rooms_count"
            :guests-count="view.guestsCount"
            :room-subtotal="confirmation.bill.room_total.amount"
            :total-price="confirmation.bill.total.amount"
            :booking="confirmation"
          />
        </div>
      </div>
    </BaseSection>
    <BaseSection container-size="xl" tone="paper" spacing="md" class="!pt-[60px] sm:!pt-8">
      <BookingWhatsNext v-if="confirmation.status !== 'cancelled'" />
      <div class="mt-4 grid gap-4 lg:grid-cols-2 lg:items-start">
        <BookingTimeline
          :booking="confirmation"
          :confirmed-at-label="bookingTimestampLabel(confirmation.created_at)"
          :check-in="confirmation.check_in"
          :check-out="confirmation.check_out"
          check-in-time="2:00 PM"
          check-out-time="12:00 PM"
        />
        <BookingHelpfulActions
          :reservation-number="confirmation.booking_code"
          :room-name="confirmation.room_type.name"
          :check-in="confirmation.check_in"
          :check-out="confirmation.check_out"
          :downloading-invoice="downloadingInvoice"
          :invoice-error="invoiceError"
          @download-invoice="downloadInvoice"
        />
      </div>
    </BaseSection>
  </div>
  <BaseSection v-else container-size="xl" tone="paper" spacing="md" class="mt-[--header-height]">
    <h1 class="mb-6 font-display text-4xl text-ink">{{ loading && credentials ? 'Loading your booking' : 'Booking details unavailable' }}</h1>
    <p v-if="loading && credentials" role="status" class="text-muted">Please wait while we load your latest reservation details.</p>
    <template v-else>
      <p role="alert" class="text-muted">{{ lookupError || 'Open the booking link containing your booking code and email, or contact the hotel for help.' }}</p>
      <div class="mt-6 flex flex-wrap gap-4">
        <button v-if="credentials" type="button" class="border border-line bg-white px-6 py-3 text-ink hover:border-copper" @click="load">Try Again</button>
        <BaseArrowCta to="/contact" variant="gold">Contact Hotel</BaseArrowCta>
      </div>
    </template>
  </BaseSection>
</template>

<script setup lang="ts">
useHead({ meta: [{ name: 'robots', content: 'noindex, nofollow' }, { name: 'referrer', content: 'no-referrer' }] })
useSeoMetaData({ title: 'Booking Details', description: 'Your booking request and reservation details at Q Hotel Dhaka.', path: '/booking-confirmed' })
const { confirmation, loading, lookupError, credentials, load, downloadingInvoice, invoiceError, downloadInvoice } = useBookingLookup()
const view = computed(() => confirmation.value ? bookingConfirmationView(confirmation.value) : null)
const pinnedCurrency = useState<string | null>('currency-pinned', () => null)
watchEffect(() => { pinnedCurrency.value = confirmation.value?.bill.total.currency ?? null })
onBeforeUnmount(() => { pinnedCurrency.value = null })
</script>
