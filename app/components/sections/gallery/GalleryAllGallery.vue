<template>
  <!-- All Gallery: category filter tabs over a photo grid, wired to the
       existing BaseLightbox (same open-on-click pattern as InstagramSection),
       with a "Load More" reveal instead of pagination. Categories and photos come
       from the admin panel. -->
  <BaseSection
    id="gallery-all"
    labelled-by="gallery-all-title"
    tone="paper"
    spacing="lg"
    container-size="xl"
    class="!pt-16 !pb-16 sm:!pt-[70px] sm:!pb-[70px]"
  >
    <FadeReveal>
      <div class="flex flex-col items-center text-center">
        <h2
          id="gallery-all-title"
          class="section-title"
        >
          All Gallery
        </h2>

        <div
          role="tablist"
          aria-label="Gallery categories"
          class="mt-10 flex flex-wrap justify-center gap-2.5"
        >
          <button
            v-for="tab in tabs"
            :id="`gallery-tab-${tab.slug ?? 'all'}`"
            :key="tab.slug ?? 'all'"
            type="button"
            role="tab"
            :aria-selected="activeSlug === tab.slug"
            aria-controls="gallery-panel"
            :class="[
              'border px-5 py-2 text-xs font-medium uppercase transition-colors duration-fast',
              activeSlug === tab.slug
                ? 'border-gold bg-sand text-ink'
                : 'border-gold/60 text-ink hover:bg-sand/50',
            ]"
            @click="handleTabClick(tab.slug)"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>
    </FadeReveal>

    <FadeReveal>
      <div
        id="gallery-panel"
        role="tabpanel"
        :aria-labelledby="`gallery-tab-${activeSlug ?? 'all'}`"
        :aria-busy="isLoading"
        class="mt-12 flex flex-col items-center gap-12 lg:mt-16"
      >
        <div
          v-if="images.length"
          class="grid w-full grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
        >
          <button
            v-for="(image, index) in images"
            :key="image.id"
            type="button"
            class="group relative isolate aspect-[418/320] cursor-zoom-in overflow-hidden bg-line/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper"
            :aria-label="`Open image: ${image.alt}`"
            @click="lightboxIndex = index"
          >
            <BaseImage
              :src="image.src"
              :alt="image.alt"
              :width="418"
              :height="320"
              :quality="90"
              sizes="xs:240px sm:420px"
              class="absolute inset-0 h-full w-full object-cover transition-transform duration-normal ease-premium group-hover:scale-105"
            />
          </button>
        </div>

        <p v-if="isLoading" role="status" class="text-base text-ink/65">
          Loading photos…
        </p>
        <div v-else-if="hasError" role="alert" class="flex flex-col items-center gap-4 text-center">
          <p class="text-base text-ink">The photos could not be loaded.</p>
          <BaseArrowCta variant="gold-outline" @click="retry">
            Try Again
          </BaseArrowCta>
        </div>
        <BaseEmptyState
          v-else-if="!images.length"
          description="Photos will appear here soon. Please check back to explore the hotel."
        />

        <BaseArrowCta v-if="hasMore && !isLoading && !hasError" variant="gold" @click="showMore">
          Load More
        </BaseArrowCta>
      </div>
    </FadeReveal>

    <BaseLightbox
      v-model:index="lightboxIndex"
      :images="images"
      label="Q Hotel Dhaka gallery"
    />
  </BaseSection>
</template>

<script setup lang="ts">
const {
  categories,
  activeSlug,
  images,
  hasMore,
  isLoading,
  hasError,
  selectCategory,
  showMore,
  retry,
} = useGallery();

const tabs = computed(() => [
  { slug: null, label: "All" },
  ...categories.value.map((category) => ({
    slug: category.slug,
    label: category.name,
  })),
]);

const lightboxIndex = ref<number | null>(null);

function handleTabClick(slug: string | null) {
  lightboxIndex.value = null;
  selectCategory(slug);
}
</script>
