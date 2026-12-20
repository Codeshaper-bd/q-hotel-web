<script setup lang="ts">
import RoundTableIcon from "~/components/icons/RoundTableIcon.vue";
import type { EventHall } from "#shared/types/eventHall";

const props = defineProps<{
  halls: EventHall[];
}>();

/** Each hall with the three photo slots of its card filled */
const venues = computed(() =>
  props.halls.map((hall) => {
    const feature = hall.images[0]!;

    return {
      hall,
      images: {
        feature,
        lounge: hall.images[1] ?? feature,
        architectural: hall.images[2] ?? feature,
      },
      capacities:
        hall.seatingStyle && hall.capacity
          ? [{ label: hall.seatingStyle, guests: `${hall.capacity} Guests`, icon: RoundTableIcon }]
          : [],
    };
  }),
);

const {
  isReservationOpen,
  isSubmittedOpen,
  isSubmitting,
  submittedDetails,
  selectedHallId,
  errorMessage,
  fieldErrors,
  submissionCount,
  openReservation,
  submitReservation,
} = useEventReservation(() => props.halls);
</script>

<!--
  Event venue showcase: one shared heading, then every event hall repeats the
  same editorial card (VenueEditorialCard) followed by its own Capacity
  Overview + Equipment & Services block.

  Every venue's "Book Space" opens the same reservation modal, with that
  venue's name and photo fixed as the booking's venue.
-->
<template>
  <section
    aria-labelledby="venue-showcase-title"
    class="bg-[#F5F1E9] text-[#171717]"
  >
    <BaseContainer size="xl" class="pt-16 md:pt-20 desktop:pt-24">
      <FadeReveal>
        <div class="mb-14 flex flex-col items-center text-center">
          <h2
            id="venue-showcase-title"
            class="section-title"
          >
            Find The Perfect Venue
          </h2>
        </div>
      </FadeReveal>
    </BaseContainer>

    <!-- Each venue's card is followed by its own Capacity Overview + Equipment
         & Services block, so the two stay a single repeating unit per venue -->
    <template v-for="(venue, venueIndex) in venues" :key="venue.hall.id">
      <BaseContainer size="xl" :class="venueIndex > 0 ? 'pt-14' : ''">
        <VenueEditorialCard
          :title="venue.hall.name"
          :title-id="`venue-${venue.hall.slug}-title`"
          :description="venue.hall.description"
          :ideal-for="venue.hall.idealFor"
          :images="venue.images"
        >
          <template #cta>
            <BaseArrowCta
              variant="gold"
              class="self-start"
              @click="openReservation(venue.hall)"
            >
              Book Space
            </BaseArrowCta>
          </template>
        </VenueEditorialCard>
      </BaseContainer>

      <CapacityOverviewSection
        :capacities="venue.capacities"
        :area="venue.hall.size"
        :equipment="venue.hall.equipment"
        :setups="venue.hall.setups"
      />
    </template>

    <BaseContainer v-if="!halls.length" size="xl" class="pb-20">
      <BaseEmptyState description="Our event venues will appear here soon. Contact us to plan your event.">
        <BaseArrowCta to="/contact" variant="gold">
          Contact Us
        </BaseArrowCta>
      </BaseEmptyState>
    </BaseContainer>

    <EventReservationModal
      v-if="halls.length"
      v-model="isReservationOpen"
      :halls="halls"
      :hall-id="selectedHallId"
      :submitting="isSubmitting"
      :error-message="errorMessage"
      :field-errors="fieldErrors"
      :submission-count="submissionCount"
      @submit="submitReservation"
    />

    <EventReservationSubmittedModal
      v-model="isSubmittedOpen"
      :details="submittedDetails"
    />
  </section>
</template>
