<!--
  Dining venue card: photo collage (main image + top/bottom pair),
  intro copy, info card, and details grid — one restaurant per card.
-->
<template>
  <div :id="restaurant.slug" class="scroll-mt-24 bg-[#FDFBF7] px-4 py-8 sm:px-6 md:py-10 desktop:px-10">
    <FadeReveal>
      <div class="flex flex-wrap items-center gap-3 sm:gap-6">
        <h2 class="font-display text-[18px] font-normal leading-6 text-[#0F0F10] sm:text-[24px] sm:leading-8 desktop:text-[28px] desktop:leading-[38px]">
          {{ restaurant.name }}
        </h2>
        <span
          v-if="restaurant.isReservationRecommended"
          class="inline-flex items-center gap-2 border border-copper px-3 py-1.5 text-xs font-medium sm:px-4 sm:py-2 sm:text-sm uppercase text-copper"
        >
          <svg
            class="h-4 w-4 fill-current"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path
              d="m10 1.5 2.55 5.17 5.7.83-4.13 4.02.98 5.68L10 14.52 4.9 17.2l.98-5.68L1.75 7.5l5.7-.83L10 1.5Z"
            />
          </svg>
          Reservation Recommended
        </span>
      </div>
      <p v-if="restaurant.tagline" class="mt-3 text-sm text-[#A75B27] uppercase">{{ restaurant.tagline }}</p>
    </FadeReveal>

    <FadeReveal direction="up" :distance="32" start="top 92%">
      <div class="mt-6 grid gap-4 md:grid-cols-2">
        <!-- Left column: main image, fixed 480px on desktop -->
        <div class="col-span-2 md:col-span-1">
          <div class="group isolate aspect-[4/3] overflow-hidden md:aspect-auto md:h-[440px] desktop:h-[480px]">
            <BaseImage
              :src="mainImage.src"
              :alt="mainImage.alt"
              :width="1480"
              :height="1440"
              :quality="95"
              sizes="xs:100vw md:50vw xl:860px"
              class="transition-transform duration-normal ease-premium group-hover:scale-105"
            />
          </div>
        </div>

        <!-- Right column: top + bottom, combined height equals the main image -->
        <div class="col-span-2 flex flex-col gap-4 md:col-span-1">
          <FadeReveal direction="up" :distance="24" start="top 92%">
            <div class="group isolate h-64 overflow-hidden sm:h-80 md:h-[212px] desktop:h-[232px]">
              <BaseImage
                :src="topImage.src"
                :alt="topImage.alt"
                :width="1736"
                :height="704"
                :quality="95"
                sizes="xs:100vw md:50vw xl:860px"
                class="transition-transform duration-normal ease-premium group-hover:scale-105"
              />
            </div>
          </FadeReveal>

          <FadeReveal direction="up" :distance="24" start="top 92%">
            <div class="group isolate h-64 overflow-hidden sm:h-80 md:h-[212px] desktop:h-[232px]">
              <BaseImage
                :src="bottomImage.src"
                :alt="bottomImage.alt"
                :width="1736"
                :height="704"
                :quality="95"
                sizes="xs:100vw md:50vw xl:860px"
                class="transition-transform duration-normal ease-premium group-hover:scale-105"
              />
            </div>
          </FadeReveal>
        </div>
      </div>
    </FadeReveal>

    <FadeReveal direction="up" :distance="28" start="top 92%">
      <div class="mt-4 grid gap-4 md:grid-cols-2">
        <div class="col-span-2 md:col-span-1 bg-[#FCF8F0]">
          <div class="p-5">
            <h3 v-if="restaurant.introTitle" class="mb-2 font-display text-[22px] desktop:text-2xl font-semibold text-[#0F0F10]">
              {{ restaurant.introTitle }}
            </h3>
            <p class="whitespace-pre-line text-sm text-[#505155]">
              {{ restaurant.description }}
            </p>
          </div>
        </div>

        <div class="col-span-2 md:col-span-1 bg-[#FCF8F0] flex flex-col justify-center">
          <BaseInfoCard :items="infoItems" />
        </div>
      </div>
    </FadeReveal>

    <FadeReveal direction="up" :distance="28" start="top 92%">
      <div class="h-11"></div>
      <BaseDetailsGrid :items="featureItems" />
      <div class="mt-8 md:ml-[calc(50%+1.25rem)]">
        <BaseArrowCta variant="gold" @click="emit('book', restaurant)">
          Book a Table
        </BaseArrowCta>
      </div>
    </FadeReveal>
  </div>
</template>

<script setup lang="ts">
import type { Component } from "vue";
import type { Restaurant } from "#shared/types/restaurant";
import IconContact from "~/components/base/IconContact.vue";
import IconClock from "~/components/base/IconClock.vue";
import IconDressCode from "~/components/base/IconDressCode.vue";

const props = defineProps<{
  restaurant: Restaurant;
}>();

const emit = defineEmits<{
  book: [restaurant: Restaurant];
}>();

/** The collage's three slots, repeating the main photo where one is missing */
const mainImage = computed(() => props.restaurant.images[0]!);
const topImage = computed(() => props.restaurant.images[1] ?? mainImage.value);
const bottomImage = computed(() => props.restaurant.images[2] ?? mainImage.value);

/** Contact, hours and dress code; anything the admin left empty is omitted */
const infoItems = computed(() => {
  const { phone, email, openingHours, dressCode } = props.restaurant;
  const contactLines = [
    phone ? `Phone: ${phone}` : null,
    email ? `Email: ${email}` : null,
  ].filter((line) => line !== null);

  const items: { label: string; value?: string; lines?: string[]; icon: Component }[] = [];
  if (contactLines.length) items.push({ label: "Contact", lines: contactLines, icon: IconContact });
  if (openingHours) items.push({ label: "Opening Hours", value: openingHours, icon: IconClock });
  if (dressCode) items.push({ label: "Dress Code", value: dressCode, icon: IconDressCode });
  return items;
});

const featureItems = computed(() =>
  props.restaurant.features.map((feature) => ({
    label: feature.title,
    values: feature.items,
    iconSrc: feature.icon,
  })),
);
</script>
