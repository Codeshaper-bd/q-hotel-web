<template>
  <div>
    <HeroSection :content="heroContent" />
    <RoomsSection v-if="rooms.length" :rooms="rooms" />
    <FacilitiesSection />
    <MeetingsEventsSection v-if="halls.length" :halls="halls" />
    <DiningSection v-if="restaurants.length" :restaurants="restaurants" />
    <LocationSection />

    <!-- The attractions page holds the full neighbourhood guide -->
    <FadeReveal class="mt-12 flex justify-center">
      <BaseArrowCta to="/nearby-locations" variant="gold">
        Nearby Locations
      </BaseArrowCta>
    </FadeReveal>

    <FaqSection />
    <div class="hidden desktop:block desktop:h-[110px]" aria-hidden="true"></div>
  </div>
</template>

<script setup lang="ts">
useSeoMetaData({
  title: 'Retreat To Our Stylish Hotel In Dhaka',
  description: 'Q Hotel Dhaka — refined rooms, thoughtful service, and warm hospitality for business and leisure travelers in Uttara, Dhaka. Check availability and reserve your stay.',
  path: '/'
})

useHotelSchema()

const [heroContent, rooms, halls, restaurants] = await Promise.all([
  useHeroSection('home'),
  useRoomTypes(),
  useEventHalls(),
  useRestaurants()
])
</script>
