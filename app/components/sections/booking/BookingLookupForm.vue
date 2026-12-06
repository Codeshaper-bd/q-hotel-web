<template>
  <!--
    Guests have no accounts: the booking code plus the email they booked with
    opens their booking. A match is checked here, so mistakes show beside the
    form, then the booking details page displays it.
  -->
  <div class="mx-auto max-w-xl bg-white p-7 shadow-[0_24px_60px_-28px_rgb(var(--color-night)/0.35)] sm:p-10">
    <h1 id="find-booking-title" class="font-display text-[1.75rem] font-semibold text-ink sm:text-4xl">Find My Booking</h1>
    <p class="mt-3 text-base text-muted">
      Enter your booking code and the email address you used to book.
    </p>

    <form class="mt-8 flex flex-col gap-6" :aria-busy="isLoading" @submit.prevent="findBooking">
      <div>
        <label :class="labelClass" for="lookup-code">Booking Code<span class="text-[#FF0000]" aria-hidden="true"> *</span></label>
        <input
          id="lookup-code"
          v-model.trim="bookingCode"
          name="booking_code"
          type="text"
          autocomplete="off"
          autocapitalize="characters"
          placeholder="RMB-00012"
          :class="inputClass"
          required
        >
      </div>
      <div>
        <label :class="labelClass" for="lookup-email">Email Address<span class="text-[#FF0000]" aria-hidden="true"> *</span></label>
        <input
          id="lookup-email"
          v-model.trim="email"
          name="email"
          type="email"
          autocomplete="email"
          placeholder="someone@gmail.com"
          :class="inputClass"
          required
        >
      </div>

      <p v-if="errorText" role="alert" class="text-sm font-medium text-[#B3261E]">{{ errorText }}</p>

      <button
        type="submit"
        class="min-h-[52px] bg-champagne px-6 text-sm font-semibold uppercase text-ink transition-colors duration-fast hover:bg-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean disabled:cursor-not-allowed disabled:opacity-60"
        :disabled="isLoading"
      >
        {{ isLoading ? 'Searching…' : 'View Booking' }}
      </button>
    </form>

    <p class="mt-6 text-sm text-muted">
      Can't find your booking code?
      <NuxtLink to="/contact" class="text-copper underline underline-offset-2">Contact the hotel</NuxtLink>.
    </p>
  </div>
</template>

<script setup lang="ts">
const labelClass = 'mb-2.5 block text-sm uppercase tracking-[0.06em] text-ink/70'
const inputClass = 'h-[52px] w-full border border-ink/40 bg-white px-4 text-base text-ink placeholder:text-ink/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ocean'

const bookingCode = ref('')
const email = ref('')
const isLoading = ref(false)
const errorText = ref('')

function messageFor(error: unknown): string {
  const status = (error as { statusCode?: number }).statusCode
  if (status === 404) return 'No booking matches this booking code and email. Please check both and try again.'
  if (status === 422) return 'Please enter a valid booking code and email address.'
  if (status === 429) return 'Too many requests. Please wait a minute and try again.'
  return 'We could not look up your booking. Please try again.'
}

async function findBooking() {
  if (isLoading.value) return

  isLoading.value = true
  errorText.value = ''
  const query = { booking_code: bookingCode.value.toUpperCase(), email: email.value }
  try {
    await $fetch('/api/room-bookings/lookup', { method: 'POST', body: query, timeout: 15000, retry: 0 })
    await navigateTo({ path: '/booking-confirmed', query })
  } catch (error) {
    errorText.value = messageFor(error)
  } finally {
    isLoading.value = false
  }
}
</script>
