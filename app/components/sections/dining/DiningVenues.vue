<template>
  <!--
    Dining page showcase: section heading above the loopable DiningCard —
    one card per restaurant.
  -->
  <BaseSection
    tone="paper"
    spacing="sm"
    container-size="xl"
    aria-labelledby="dining-section-title"
    class="!pb-4 md:!pb-0 desktop:!pb-[39px] desktop:!pt-[125px]"
  >
    <FadeReveal>
      <div class="mb-14 flex flex-col items-center text-center">
        <h2
          id="dining-section-title"
          class="section-title"
        >
          Exceptional Dining, Every Time
        </h2>
      </div>
    </FadeReveal>

    <div class="space-y-10">
      <FadeReveal
        v-for="restaurant in restaurants"
        :key="restaurant.id"
        direction="up"
        :distance="32"
        start="top 92%"
      >
        <DiningCard :restaurant="restaurant" @book="openReservation" />
      </FadeReveal>
    </div>

    <BaseEmptyState
      v-if="!restaurants.length"
      class="mb-10"
      description="Our restaurants will appear here soon. Contact us to reserve a table."
    >
      <BaseArrowCta to="/contact" variant="gold">
        Contact Us
      </BaseArrowCta>
    </BaseEmptyState>
  </BaseSection>

  <RestaurantReservationModal
    v-model="isReservationOpen"
    :restaurant="selectedRestaurant"
    :submitting="isSubmitting"
    :error-message="errorMessage"
    :field-errors="fieldErrors"
    :submission-count="submissionCount"
    @submit="submitReservation"
  />

  <ReservationSubmittedModal
    v-model="isSubmittedOpen"
    :details="submittedDetails"
  />
</template>

<script setup lang="ts">
import type { Restaurant } from "#shared/types/restaurant";

defineProps<{
  restaurants: Restaurant[];
}>();

const {
  isReservationOpen,
  isSubmittedOpen,
  isSubmitting,
  selectedRestaurant,
  submittedDetails,
  errorMessage,
  fieldErrors,
  submissionCount,
  openReservation,
  submitReservation,
} = useTableReservation();
</script>
