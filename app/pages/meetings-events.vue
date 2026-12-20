<template>
  <div>
    <PageBanner
      title="Your Perfect Event Starts Here"
      title-class="font-semibold"
      description-class="max-w-[820px] text-balance text-sm font-medium text-white mt-2 md:text-base" 
      description="Versatile event spaces, modern amenities, and personalized service come together to create seamless, memorable experiences for every meeting, celebration, and special occasion."
      image="/images/meetings/meeting-bannar.png"
      :breadcrumb="[
        { label: 'Home', to: '/' },
        { label: 'Meetings & Events' },
      ]"
      is-full-screen
    >
    </PageBanner>
    <VenueShowcaseSection :halls="halls" />
    <MeetingsCateringSection />
    <FaqSection :faqs="faqs" is-tight-top />
    <div class="hidden desktop:block desktop:h-[50px]" aria-hidden="true" />
  </div>
</template>

<script setup lang="ts">
import type { BookingSearchQuery } from '~/types/booking'
import { toBookingRouteQuery } from '#imports'

function handleSearch(query: BookingSearchQuery) {
  navigateTo({ path: '/rooms', query: toBookingRouteQuery(query) })
}

useSeoMetaData({
  title: 'Meetings & Events',
  description: 'Meetings and events at Q Dhaka — versatile venues, dedicated planning, and catering for conferences, weddings, and private celebrations.',
  path: '/meetings-events',
})

const [halls, faqs] = await Promise.all([
  useEventHalls(),
  useFaqGroup('meetings-events')
])
</script>
