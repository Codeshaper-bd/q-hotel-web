<template>
  <div>
    <!-- Full-screen photograph under the header with the lookup card centred
         on it; no breadcrumb or banner copy, the card carries the page's H1 -->
    <section
      aria-labelledby="find-booking-title"
      class="mt-[var(--header-height)] px-2 sm:px-3 lg:px-4"
    >
      <!-- Side gaps match the footer's frame (p-2 / sm:p-3 / lg:p-4), so the
           photograph and footer panel line up down the page -->
      <div class="relative flex h-[calc(100svh-var(--header-height))] min-h-[680px] items-center justify-center overflow-hidden px-5 py-10 sm:px-6">
        <BaseImage
          src="/images/hero/lobby-interior.jpg"
          alt=""
          :width="2560"
          :height="1440"
          :quality="90"
          priority
          sizes="xs:100vw sm:100vw md:100vw lg:100vw xl:2560px"
          class="absolute inset-0"
        />
        <div class="absolute inset-0 bg-[#0F0F10]/50" aria-hidden="true" />

        <FadeReveal class="relative z-10 w-full">
          <BookingLookupForm />
        </FadeReveal>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
useSeoMetaData({
  title: 'Find My Booking',
  description: 'View your Q Hotel Dhaka reservation using your booking code.',
  path: '/find-booking'
})
</script>
