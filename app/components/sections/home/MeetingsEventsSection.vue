<template>
  <!--
    Meetings & Events: one photograph per event hall. On hover or keyboard focus
    (large screens with a pointer) a card flips to reveal its name,
    description and actions, and flips back to its photograph when the pointer
    or focus leaves.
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
          @mouseenter="openVenue(venue.id)"
          @mouseleave="closeVenue(venue.id)"
          @focusin="openVenue(venue.id)"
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
// Each card owns its flipped state: hovering or focusing a card opens it, and
// it closes again when the pointer or focus leaves. The first card is rendered already
// showing its details (no flip on load).
const flippedVenueIds = ref<Set<number>>(new Set([props.halls[0]!.id]));

function isVenueFlipped(venueId: number): boolean {
  return flippedVenueIds.value.has(venueId);
}

function closeVenue(venueId: number) {
  if (!flippedVenueIds.value.has(venueId)) {
    return;
  }

  const next = new Set(flippedVenueIds.value);
  next.delete(venueId);
  flippedVenueIds.value = next;
}

/** Keyboard focus leaving the card (not just moving inside it) closes it */
function onCardFocusOut(venueId: number, event: FocusEvent) {
  const card = event.currentTarget as HTMLElement;
  if (event.relatedTarget instanceof Node && card.contains(event.relatedTarget)) {
    return;
  }
  closeVenue(venueId);
}

function openVenue(venueId: number) {
  if (flippedVenueIds.value.has(venueId)) {
    return;
  }
  flippedVenueIds.value = new Set(flippedVenueIds.value).add(venueId);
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

/* From lg up only the hovered or focused card opens. */
@media (min-width: 1024px) {
  .venue-card {
    height: 540px;
    overflow: hidden;
    border: 0;
    background: transparent;
    box-shadow: none;
  }

  .venue-card-inner {
    position: relative;
    height: 100%;
  }

  .venue-face {
    position: absolute;
    inset: 0;
  }

  /* The photograph is a cover over the details. Opening slides it down out of
     the way; closing lifts it back up from the bottom to cover them again.
     Slow, symmetric ease-in-out reads as a smooth glide rather than a snap. */
  .venue-face:not(.venue-face-back) {
    z-index: 1;
    transition: transform 900ms cubic-bezier(0.65, 0, 0.35, 1);
  }

  .venue-card.is-flipped .venue-face:not(.venue-face-back) {
    transform: translateY(100%);
  }

  .venue-face-back {
    justify-content: space-between;
  }

  /* Lifting back over the details is slower than opening, so it eases over
     rather than snapping shut */
  .venue-card:not(.is-flipped) .venue-face:not(.venue-face-back) {
    transition-duration: 1200ms;
  }

}

/* Reduced motion keeps the flip's result but not its movement */
@media (prefers-reduced-motion: reduce) {
  .venue-face {
    transition: none !important;
  }
}
</style>
