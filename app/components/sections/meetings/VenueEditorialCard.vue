<!--
  Venue editorial card: the asymmetric 3-column layout shared by every event
  hall and by Catering — large feature image (50%), middle column with an
  image over an "Ideal For" panel, right column with a content panel over a
  second image. Warm cream palette, small 10px gaps, subtle image hover zoom.
  Tablet collapses to 2 columns; mobile stacks in the editorial order:
  feature, content, image, panel, image. The call to action goes in the
  `cta` slot, under the Ideal For list.
-->
<template>
  <div class="grid gap-2.5 md:grid-cols-2 lg:grid-cols-[5fr_2.4fr_2.6fr] lg:grid-rows-2">
    <!-- Large feature image — left, spans both rows on desktop -->
    <FadeReveal
      direction="up"
      :distance="24"
      start="top 92%"
      class="md:col-start-1 md:row-start-1 md:row-span-2 lg:col-start-1 lg:row-start-1 lg:row-span-2"
    >
      <div class="group relative h-72 overflow-hidden sm:h-96 md:h-full md:min-h-[26rem] lg:min-h-[38rem]">
        <BaseImage
          :src="images.feature.src"
          :alt="images.feature.alt"
          :width="1200"
          :height="900"
          :quality="imageQuality"
          sizes="xs:100vw sm:100vw md:50vw lg:50vw"
          class="transition-transform duration-[1200ms] ease-premium group-hover:scale-[1.02]"
        />
      </div>
    </FadeReveal>

    <!-- Content panel — heading, divider, description (mobile order #2) -->
    <FadeReveal
      direction="up"
      :distance="24"
      start="top 92%"
      class="md:col-start-2 md:row-start-1 lg:col-start-3 lg:row-start-1"
    >
      <div class="flex h-full flex-col justify-between bg-[#FAF8F3] p-5">
        <component
          :is="titleTag"
          :id="titleId"
          class="border-b border-[#50515526] pb-2.5 font-display text-[22px] font-semibold text-[#171717] desktop:text-4xl"
        >
          {{ title }}
        </component>
        <p class="whitespace-pre-line text-sm text-[#505155]">
          {{ description }}
        </p>
      </div>
    </FadeReveal>

    <!-- Medium image — middle column, top (mobile order #3) -->
    <FadeReveal
      direction="up"
      :distance="24"
      start="top 92%"
      class="md:col-start-2 md:row-start-2 lg:col-start-2 lg:row-start-1"
    >
      <div class="group relative h-56 overflow-hidden sm:h-72 md:h-full md:min-h-[16rem]">
        <BaseImage
          :src="images.lounge.src"
          :alt="images.lounge.alt"
          :width="800"
          :height="600"
          :quality="imageQuality"
          sizes="xs:100vw sm:100vw md:50vw lg:24vw"
          class="transition-transform duration-[1200ms] ease-premium group-hover:scale-[1.02]"
        />
      </div>
    </FadeReveal>

    <!-- Ideal For panel + call to action (mobile order #4) -->
    <FadeReveal
      direction="up"
      :distance="24"
      start="top 92%"
      class="md:col-start-1 md:row-start-3 lg:col-start-2 lg:row-start-2"
    >
      <div class="flex h-full flex-col justify-between gap-8 bg-[#FAF8F3] p-5">
        <p
          v-if="idealFor.length"
          class="text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-[#A75B27]"
        >
          Ideal For
        </p>
        <ul class="space-y-3.5">
          <li
            v-for="item in idealFor"
            :key="item"
            class="flex items-center gap-3"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M14 7.104V12.6667C14 13.0203 13.8595 13.3594 13.6095 13.6095C13.3594 13.8595 13.0203 14 12.6667 14H3.33333C2.97971 14 2.64057 13.8595 2.39052 13.6095C2.14048 13.3594 2 13.0203 2 12.6667V3.33333C2 2.97971 2.14048 2.64057 2.39052 2.39052C2.64057 2.14048 2.97971 2 3.33333 2H11.5627"
                stroke="#D78C38"
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M6 7.33073L8 9.33073L14.6667 2.66406"
                stroke="#D78C38"
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>

            <!-- Avenir's glyphs sit high in the line box, so the label is
                 nudged down to optically centre it on the checkbox -->
            <span class="translate-y-0.5 text-base font-[350] leading-6 text-[#505155]">{{ item }}</span>
          </li>
        </ul>

        <slot name="cta" />
      </div>
    </FadeReveal>

    <!-- Second image — right column, bottom (mobile order #5) -->
    <FadeReveal
      direction="up"
      :distance="24"
      start="top 92%"
      class="md:col-start-2 md:row-start-3 lg:col-start-3 lg:row-start-2"
    >
      <div class="group relative h-56 overflow-hidden sm:h-72 md:h-full md:min-h-[16rem]">
        <BaseImage
          :src="images.architectural.src"
          :alt="images.architectural.alt"
          :width="800"
          :height="600"
          :quality="imageQuality"
          sizes="xs:100vw sm:100vw md:50vw lg:26vw"
          class="transition-transform duration-[1200ms] ease-premium group-hover:scale-[1.02]"
        />
      </div>
    </FadeReveal>
  </div>
</template>

<script setup lang="ts">
import type { EventHallImage } from '#shared/types/eventHall'

withDefaults(defineProps<{
  title: string
  titleId?: string
  /** h3 inside a section that has its own heading; h2 when the card is the section */
  titleTag?: 'h2' | 'h3'
  description: string
  idealFor: string[]
  /** feature: large left image · lounge: middle top · architectural: right bottom */
  images: {
    feature: EventHallImage
    lounge: EventHallImage
    architectural: EventHallImage
  }
  /** Compression quality (0–100) for the photographs; unset uses the provider default */
  imageQuality?: number
}>(), {
  titleTag: 'h3',
})
</script>
