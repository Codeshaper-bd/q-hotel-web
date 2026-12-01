<!-- A page section that keeps its heading while it has nothing to show. -->
<template>
  <BaseSection
    :id="id"
    :labelled-by="`${id}-title`"
    tone="paper"
    spacing="lg"
    container-size="xl"
  >
    <BaseTitle :id="`${id}-title`" title-class="mb-10">
      {{ title }}
    </BaseTitle>
    <BaseEmptyState :description="description">
      <BaseArrowCta to="/contact" variant="gold">
        Contact Us
      </BaseArrowCta>
    </BaseEmptyState>
  </BaseSection>
</template>

<script setup lang="ts">
defineProps<{
  /** Anchor id of the section this stands in for */
  id: string
  title: string
  description: string
}>()
</script>
