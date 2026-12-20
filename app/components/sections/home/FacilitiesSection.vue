<script setup lang="ts">
import FacilityMorphIcon from "~/components/icons/FacilityMorphIcon.vue";
import type { FacilityIconName } from "~/types/facility";

/**
 * Amenity tile: label plus its Figma icon. `composite` icons already include
 * the circular frame; glyph-only icons are centered inside a drawn circle.
 */
interface FacilityAmenity {
  id: FacilityIconName;
  label: string;
  composite?: boolean;
}

const amenities: FacilityAmenity[] = [
  { id: "airport-shuttle", label: "Airport Transfers", composite: true },
  { id: "parking", label: "Parking" },
  { id: "dining", label: "Dining", composite: true },
  { id: "swimming-pool", label: "Swimming Pool" },
  { id: "wellness", label: "Gym & Wellness" },
  { id: "room-service", label: "24hr Room Service" },
  { id: "ip-tv", label: "Smart TV" },
  { id: "security", label: "24 Hours Security" },
  { id: "mini-bar", label: "Mini Bar", composite: true },
  { id: "valet-laundry", label: "Valet Laundry", composite: true },
];

const GRID_COLUMNS = 5;

/** Checkerboard tint for the 5-column desktop grid, matching the Figma */
function tileTintClass(index: number): string {
  const column = index % GRID_COLUMNS;
  const row = Math.floor(index / GRID_COLUMNS);
  return (column + row) % 2 === 1 ? "lg:bg-cream" : "lg:bg-transparent";
}

// ─── Tile entrance ────────────────────────────────────────────────
// Diagonal wave as the tiles scroll into view (see useWaveReveal).
const gridRef = ref<HTMLElement | null>(null);
useWaveReveal(gridRef, "[data-tile]");
</script>

<template>
  <!--
    Facilities & Amenities: light section with a five-column checkerboard of
    amenity tiles (circled icon above its label) and a closing
    "View All Facilities" CTA, following the Figma design.
  -->
  <BaseSection
    id="facilities"
    labelled-by="facilities-title"
    tone="paper"
    container-size="xl"
    class="desktop:!pt-[140px] motion-safe:desktop:!pt-[90px] !pb-0"
  >
    <BaseTitle id="facilities-title">Facilities &amp; Amenities</BaseTitle>

    <!-- 47px plus the title's 13px word-mask overhang gives the design's 60px -->
    <!-- Tiles rise in row by row as each row scrolls into view (see the
         tile entrance script) -->
    <div>
      <ul
        ref="gridRef"
        class="mx-auto mt-10 grid max-w-[101.25rem] grid-cols-2 gap-px bg-line/20 sm:grid-cols-3 lg:mt-[47px] lg:grid-cols-5 lg:gap-0 lg:bg-transparent"
      >
        <li
          v-for="(amenity, amenityIndex) in amenities"
          :key="amenity.id"
          data-tile
          :class="[
            'facility-tile animated-border group relative isolate flex h-[168px] flex-col items-center justify-center gap-1.5 overflow-hidden bg-paper px-3 text-center sm:h-[200px] lg:h-[240px]',
            tileTintClass(amenityIndex),
          ]"
        >
          <span class="relative flex size-[52px] shrink-0 items-center justify-center">
            <!-- The icon sources are drawn for a 68px circle (31px glyphs);
                 the design shows them in a 52px circle with 20.7px glyphs -->
            <FacilityMorphIcon
              :name="amenity.id"
              :class="['max-w-none shrink-0', amenity.composite ? 'scale-[0.7647]' : 'scale-[0.6667]']"
            />
            <span
              v-if="!amenity.composite"
              aria-hidden="true"
              class="pointer-events-none absolute inset-0 rounded-full border border-[#0F0F10]/20 transition-colors duration-fast group-hover:border-[#D78C38]/60"
            />
          </span>
          <span class="relative block text-base leading-6 text-[#0F0F10] sm:text-xl sm:leading-[30px]">
            {{ amenity.label }}
          </span>
        </li>
      </ul>
    </div>

    <FadeReveal class="mt-10 flex justify-center lg:mt-[42px]">
      <BaseArrowCta
        to="/facilities-amenities"
        variant="gold"
        class="!gap-1 [&_.arrow-cta-arrow]:size-3.5 [&_.arrow-cta-icon]:w-11"
        label-class="!px-4 !text-sm !font-medium !leading-5"
        background-class="!bg-[#E9C588] group-hover:!bg-gold group-focus-visible:!bg-gold"
      >
        View All Facilities
      </BaseArrowCta>
    </FadeReveal>
  </BaseSection>
</template>
