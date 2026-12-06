<script setup lang="ts">
const { hotel, attractions } = useNearbyAttractions();

const titleRef = ref<HTMLElement | null>(null);
useWordReveal(titleRef);
</script>

<template>
  <!--
    Explore / Location: the hotel's interactive night map as a full-bleed
    backdrop. Landmarks are pins; hovering or clicking one opens its card on
    the map. The map's fallback card keeps the address readable as real HTML
    when the map is still loading or fails.
  -->
  <!-- -mt-px tucks the section 1px under the one above: on laptop screens with
       fractional display scaling the two night surfaces otherwise leave a
       sub-pixel seam where the page background shows through as a hairline -->
  <section
    id="location"
    aria-labelledby="location-title"
    class="relative isolate -mt-px overflow-hidden bg-night text-paper"
  >
    <!-- Heading sits above the map on the section's own night colour; the
         map's top edge feathers into that same colour, so the two read as one
         surface rather than a title stacked on a panel -->
    <BaseContainer size="xl" class="relative z-10 pt-16 md:pt-20 desktop:pt-24">
      <h2
        id="location-title"
        ref="titleRef"
        class="section-title text-center text-paper"
      >
        Explore Q Hotel Dhaka
      </h2>
    </BaseContainer>

    <!-- Deliberately not scroll-revealed: the map carries the dark overlay that
         blends this section into the one above, so it must be there at all
         times, including mid-scroll -->
    <div class="relative -mt-4 h-[36rem] sm:h-[42rem] lg:h-[48rem]">
      <LocationMap
        class="absolute inset-0"
        :hotel="hotel"
        :attractions="attractions"
      />
    </div>
  </section>
</template>
