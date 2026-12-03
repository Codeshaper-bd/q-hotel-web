<template>
  <!--
    Full FAQ library for the dedicated /faqs page: one accordion per admin panel group,
    each with its own heading. Reuses the same FaqAccordion the home page
    teaser uses, so behaviour and visual language stay identical — only the
    scope is larger here. idPrefix keeps each group's element ids unique.
  -->
  <BaseSection tone="paper" spacing="lg" container-size="lg" aria-labelledby="faqs-list-title" class="!pb-4 sm:!pb-8">
    <div class="flex flex-col items-center text-center">
      <h2 id="faqs-list-title" class="section-title">
        Everything You Need To Know
      </h2>
      <p class="mt-4 max-w-xl text-ink/60">
        Browse answers by topic, or reach out to our concierge team if you can't find what you're looking for.
      </p>
    </div>

    <BaseEmptyState
      v-if="!groups.length"
      class="mt-8"
      description="Answers to common questions will appear here soon. Contact us if you need help."
    />
    <div v-else class="mx-auto mt-16 max-w-3xl space-y-14">
      <div v-for="group in groups" :key="group.slug">
        <h3 class="font-display text-[22px] font-semibold text-[#373737] desktop:text-2xl">
          {{ group.name }}
        </h3>
        <FaqAccordion :items="group.faqs" :id-prefix="`faq-${group.slug}`" class="mt-4" />
      </div>
    </div>
  </BaseSection>
</template>

<script setup lang="ts">
import type { FaqGroup } from '#shared/types/faq'

const props = defineProps<{
  groups: FaqGroup[]
}>()

// FAQ structured data for rich results, covering every group on this page
useHead(() => ({ script: toFaqStructuredData(props.groups.flatMap(group => group.faqs)) }))
</script>
