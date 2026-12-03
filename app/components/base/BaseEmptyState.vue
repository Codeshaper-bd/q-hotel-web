<!--
  Shown where a list would be when there is nothing to put in it: the brand
  mark, a title and a description, with no frame or fill of its own so it sits
  directly on the section. The default slot adds an action under the text.
-->
<template>
  <div class="flex min-h-[24rem] w-full flex-col items-center justify-center px-6 py-14 text-center md:min-h-[30rem] md:py-20">
    <!-- Brand mark in a soft ring -->
    <div class="flex size-24 items-center justify-center rounded-full bg-champagne/25" aria-hidden="true">
      <svg class="size-10 text-copper" viewBox="0 0 51 50" fill="currentColor">
        <path v-for="(markPath, index) in qHotelLogoPaths" :key="index" :d="markPath" />
      </svg>
    </div>

    <p class="mt-8 font-display text-[28px] font-semibold leading-9 text-ink md:text-4xl md:leading-[2.75rem]">
      {{ title }}
    </p>

    <div class="mt-5 flex items-center gap-3" aria-hidden="true">
      <span class="h-px w-12 bg-gold/60" />
      <span class="size-1.5 rotate-45 bg-gold" />
      <span class="h-px w-12 bg-gold/60" />
    </div>

    <p class="mt-5 max-w-md text-sm leading-7 text-muted md:text-base">
      {{ description }}
    </p>

    <div v-if="$slots.default" class="mt-8">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  description?: string
}>(), {
  title: 'No data found',
  description: 'There is nothing to show here just yet. Please check back soon.'
})
</script>
