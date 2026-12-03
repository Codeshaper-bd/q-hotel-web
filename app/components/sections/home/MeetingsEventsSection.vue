<template>
  <!--
    Meetings & Events: one photograph per event hall. On hover or keyboard focus
    (large screens with a pointer) one card flips to reveal its name,
    description and actions while the others show their photographs. With
    nothing active, the first card is the one showing its details.
    Below lg (mobile and tablet) there is no flip: each venue is a plain
    card, photo on top and its details beneath.
  -->
  <BaseSection
    id="meetings-events"
    labelled-by="meetings-events-title"
    tone="paper"
    spacing="lg"
    container-size="xl"
    class="desktop:!pb-[140px] desktop:!pt-[130px]"
  >
    <BaseTitle id="meetings-events-title">Meetings &amp; Events</BaseTitle>

    <div>
      <!-- 47px plus the title's 13px word-mask overhang gives the design's 60px -->
      <ul
        ref="venuesRef"
        class="mx-auto mt-10 grid max-w-lg gap-6 lg:mt-[47px] lg:max-w-[101.25rem] lg:grid-cols-3 lg:gap-5"
      >
        <li
          v-for="venue in halls"
          :key="venue.id"
          data-venue-card
          :class="['venue-card', { 'is-flipped': isVenueFlipped(venue.id) }]"
          @mouseenter="hoveredVenueId = venue.id"
          @mouseleave="hoveredVenueId = null"
          @focusin="focusedVenueId = venue.id"
          @focusout="onCardFocusOut(venue.id, $event)"
        >
          <article class="venue-card-inner" :aria-label="venue.name">
            <div class="venue-face relative aspect-[4/3] overflow-hidden bg-line/40 sm:aspect-[16/9] lg:aspect-auto">
              <BaseImage
                :src="venue.images[0]!.src"
                :alt="venue.images[0]!.alt"
                :width="1054"
                :height="1080"
                sizes="xs:100vw sm:100vw lg:33vw xl:527px"
                class="absolute inset-0"
              />
            </div>

            <div
              class="venue-face venue-face-back flex flex-col gap-4 bg-white p-6 lg:overflow-hidden lg:p-5 xl:p-6"
            >
              <h3 class="font-display text-[22px] leading-[30px] text-[#0F0F10] desktop:text-[28px] desktop:leading-[38px]">
                {{ venue.name }}
              </h3>

              <div class="flex flex-col gap-4">
                <p class="text-sm leading-6 text-[#505155] lg:text-[13px] lg:leading-5 xl:text-base xl:leading-6">
                  {{ venue.description }}
                </p>

                <div class="flex flex-wrap gap-4 lg:gap-3 xl:gap-6">
                  <BaseArrowCta
                    variant="gold"
                    class="!gap-1 [&_.arrow-cta-arrow]:size-3.5 [&_.arrow-cta-icon]:w-11"
                    label-class="!px-4 !text-sm !font-medium !leading-5"
                    @click="openReservation(venue)"
                  >
                    Book Space
                  </BaseArrowCta>
                  <BaseArrowCta
                    variant="gold-outline"
                    class="[&_.arrow-cta-arrow]:size-3.5 [&_.arrow-cta-icon]:w-11"
                    label-class="!px-4 !text-sm !font-medium !leading-5"
                    @click="openDetails(venue)"
                  >
                    View Details
                  </BaseArrowCta>
                </div>
              </div>
            </div>
          </article>
        </li>
      </ul>
    </div>
  </BaseSection>

  <EventHallDetailsDialog
    v-model:open="isDetailsOpen"
    :hall="detailsHall"
    @book="handleBookFromDetails"
  />

  <!-- "Book Space" opens this modal with the clicked hall selected -->
  <EventReservationModal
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
</template>

<script setup lang="ts">
import type { EventHall } from "#shared/types/eventHall";

const props = defineProps<{
  /** At least one hall; the page hides the section otherwise */
  halls: EventHall[];
}>();

// Venue cards sweep in as a diagonal wave as they scroll into view
// (see useWaveReveal), after the title's word reveal is under way.
const venuesRef = ref<HTMLElement | null>(null);
useWaveReveal(venuesRef, "[data-venue-card]");

// ─── Card flip ──────────────────────────────────────────────────────
// One card shows its details at a time: the hovered one, then the focused
// one, otherwise the first card by default.
const FIRST_VENUE_ID = props.halls[0]!.id;
const hoveredVenueId = ref<number | null>(null);
const focusedVenueId = ref<number | null>(null);
const activeVenueId = computed(
  () => hoveredVenueId.value ?? focusedVenueId.value ?? FIRST_VENUE_ID,
);

function isVenueFlipped(venueId: number): boolean {
  return activeVenueId.value === venueId;
}

function onCardFocusOut(venueId: number, event: FocusEvent) {
  const card = event.currentTarget as HTMLElement;
  const nextTarget = event.relatedTarget;
  if (nextTarget instanceof Node && card.contains(nextTarget)) {
    return;
  }
  if (focusedVenueId.value === venueId) {
    focusedVenueId.value = null;
  }
}

// ─── Venue details popup ────────────────────────────────────────────
const isDetailsOpen = ref(false);
const detailsHall = ref<EventHall>();

function openDetails(hall: EventHall) {
  detailsHall.value = hall;
  isDetailsOpen.value = true;
}

// ─── Reservation modal ──────────────────────────────────────────────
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

/** The details popup closes fully before the booking popup takes its place */
async function handleBookFromDetails(hall: EventHall) {
  isDetailsOpen.value = false;
  await nextTick();
  openReservation(hall);
}
</script>

<style scoped>
/* Below lg every venue is a plain card: photo on top, details beneath. */
.venue-card {
  overflow: hidden;
  border: 1px solid rgb(var(--color-line) / 0.6);
  background: white;
  box-shadow: 0 8px 24px -12px rgb(var(--color-night) / 0.2);
}

.venue-face {
  position: relative;
}

/* From lg up only the active card flips; the first card is active by default. */
@media (min-width: 1024px) {
  .venue-card {
    height: 540px;
    perspective: 1600px;
    overflow: visible;
    border: 0;
    background: transparent;
    box-shadow: none;
  }

  .venue-card-inner {
    position: relative;
    height: 100%;
    transform-style: preserve-3d;
    /* Slow, symmetric ease-in-out: the premium ease front-loads its motion
       and reads as a snap on a half-turn */
    transition: transform 1100ms cubic-bezier(0.65, 0, 0.35, 1);
  }

  .venue-card.is-flipped .venue-card-inner {
    transform: rotateY(180deg);
  }

  .venue-face {
    position: absolute;
    inset: 0;
    backface-visibility: hidden;
  }

  .venue-face-back {
    justify-content: space-between;
    transform: rotateY(180deg);
  }
}

/* Reduced motion keeps the flip's result but not its movement */
@media (prefers-reduced-motion: reduce) {
  .venue-card-inner {
    transition: none;
  }
}
</style>
