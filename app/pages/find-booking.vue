<template>
  <BaseSection container-size="xl" tone="paper" spacing="md" class="mt-[--header-height]">
    <BookingLookupForm />
  </BaseSection>
</template>

<script setup lang="ts">
useSeoMetaData({
  title: 'Find My Booking',
  description: 'View your Q Hotel Dhaka reservation using your booking code and email address.',
  path: '/find-booking'
})
</script>
