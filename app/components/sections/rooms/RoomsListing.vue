<template>
  <BaseSection
    id="room-list"
    labelled-by="room-list-title"
    tone="paper"
    spacing="md"
    container-size="xl"
    class="!pb-4 !pt-8 sm:!pt-0 desktop:!pb-[36px]"
  >
    <h2 id="room-list-title" class="sr-only">Available Rooms</h2>

    <p v-if="hasQuery" class="font-medium text-ink">
      Search Result ({{ rooms.length }})
    </p>

    <div
      class="flex flex-col xl:grid xl:grid-cols-[26rem_1fr] xl:items-start xl:gap-8"
      :class="hasQuery ? 'mt-8' : 'sm:mt-12'"
    >
      <!-- Below xl the room list comes first and the hotel / contact information
           follows it; from xl the sidebar sits to the left -->
      <div class="order-2 mt-10 xl:order-1 xl:mt-0 xl:sticky xl:top-28">
        <RoomsSidebar />
      </div>

      <div class="order-1 flex flex-col gap-6 xl:order-2">
        <RoomListCard v-for="room in rooms" :key="room.id" :room="room" />
        <BaseEmptyState
          v-if="!rooms.length"
          :title="hasQuery ? 'No rooms available for your dates' : 'No rooms to show yet'"
          :description="hasQuery
            ? 'Sorry, we have no rooms available for the dates and guests you selected. Please try different dates or fewer guests, or contact us and we will help you find a room.'
            : 'Our rooms and suites will appear here soon. Contact us for rates and availability.'"
        >
          <BaseArrowCta to="/contact" variant="gold">
            Contact Us
          </BaseArrowCta>
        </BaseEmptyState>
      </div>
    </div>
  </BaseSection>
</template>

<script setup lang="ts">
import type { Room } from "#shared/types/room";
import { parseBookingRouteQuery } from "#imports";

defineProps<{
  rooms: Room[];
}>();

const route = useRoute();
const hasQuery = computed(() => !!parseBookingRouteQuery(route.query));
</script>
