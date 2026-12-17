<template>
  <div>
    <HeroSection :content="heroContent" />
    <RoomsSection v-if="rooms.length" :rooms="rooms" />
    <BaseEmptySection
      v-else
      id="rooms"
      title="Rooms and Suites"
      description="Our rooms and suites will appear here soon. Contact us for rates and availability."
    />
    <FacilitiesSection />
    <MeetingsEventsSection v-if="halls.length" :halls="halls" />
    <BaseEmptySection
      v-else
      id="meetings-events"
      title="Meetings & Events"
      description="Our event venues will appear here soon. Contact us to plan your event."
    />
    <CateringSection title="Catering Service" title-placement="section" />
    <DiningSection v-if="restaurants.length" :restaurants="restaurants" />
    <BaseEmptySection
      v-else
      id="dining"
      title="Dining"
      description="Our restaurants will appear here soon. Contact us to reserve a table."
    />
    <LocationSection />

    <!-- The attractions page holds the full neighbourhood guide -->
    <FadeReveal class="mt-12 flex justify-center">
      <BaseArrowCta to="/nearby-locations" variant="gold">
        Nearby Locations
      </BaseArrowCta>
    </FadeReveal>

    <FaqSection :faqs="faqs" is-home />
    <div class="hidden desktop:block desktop:h-[110px]" aria-hidden="true"></div>
  </div>
</template>

<script setup lang="ts">
useSeoMetaData({
  title: 'Retreat To Our Stylish Hotel In Dhaka',
  description: 'Q Dhaka — refined rooms, thoughtful service, and warm hospitality for business and leisure travelers in Uttara, Dhaka. Check availability and reserve your stay.',
  path: '/'
})

useHotelSchema()

const [heroContent, rooms, halls, restaurants, faqs] = await Promise.all([
  useHeroSection('home'),
  useRoomTypes(),
  useEventHalls(),
  useRestaurants(),
  useFaqGroup('overview')
])
</script>
