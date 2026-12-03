<template>
  <div class="bg-white p-7 sm:p-10">
    <h2 class="font-display text-2xl text-ink sm:text-3xl">
      Explore More
    </h2>
    <div class="mt-8 grid grid-cols-3 gap-3">
      <NuxtLink
        v-for="item in exploreLinks"
        :key="item.label"
        :to="item.to"
        class="group"
      >
        <div class="relative aspect-[4/3] overflow-hidden bg-line/40">
          <BaseImage
            :src="item.image"
            alt=""
            :width="240"
            :height="180"
            sizes="33vw"
            class="absolute inset-0 transition-transform duration-normal ease-premium group-hover:scale-105"
          />
        </div>
        <p class="mt-2 flex items-center gap-1 text-sm font-medium text-ink">
          {{ item.label }}
          <svg
            class="h-3.5 w-3.5 text-copper"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            aria-hidden="true"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M6 3l5 5-5 5"
            />
          </svg>
        </p>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
const exploreLinks = [
  {
    label: "Dining",
    to: "/#dining",
    image: "/images/booking/dining.png",
  },
  {
    label: "Spa & Wellness",
    to: "/#facilities",
    image: "/images/booking/wellness.png",
  },
  {
    label: "Swimming Pool",
    to: "/#facilities",
    image: "/images/booking/swimming.png",
  },
];
</script>
