<template>
  <!--
    Reusable page banner: a static full-bleed photo with breadcrumb, title,
    and an optional intro statement — the shared composition every secondary
    page opens with. An optional #console slot renders below the banner,
    pulled up over its bottom edge (e.g. the booking search bar), so pages
    that need a task console keep the same overlap without duplicating it.
    An optional #scroll-cue slot renders inside the banner, anchored over its
    lower edge (e.g. the about page's mouse-shaped scroll indicator).
  -->
  <section :aria-labelledby="bannerTitleId" class="relative text-paper">
    <div
      :class="[
        'relative mt-[var(--header-height)] flex items-center justify-center overflow-hidden',
        isCompact
          ? 'h-[340px] sm:h-[420px] lg:h-[480px]'
          : [
              isFullScreenOnPhones
                ? 'h-[calc(100svh-var(--header-height))] md:h-[640px]'
                : 'h-[480px] sm:h-[640px]',
              isShortOnLaptop ? 'lg:h-[560px] xl:h-[800px]' : 'lg:h-[800px]',
            ],
      ]"
    >
      <BaseImage
        :src="image"
        alt=""
        :width="2560"
        :height="1067"
        :quality="90"
        priority
        :sizes="imageSizes"
        class="absolute inset-0"
      />
      <div class="absolute inset-0 bg-[#0F0F10]/40" aria-hidden="true" />

      <FadeReveal
        :stagger="isBrisk ? 0.08 : 0.12"
        :duration="isBrisk ? 0.8 : 1.1"
        :blur="6"
        class="relative z-10"
      >
        <div class="flex flex-col items-center gap-4 px-5 text-center sm:px-6">
          <div data-reveal-item>
            <BaseBreadcrumb v-if="breadcrumb?.length" :items="breadcrumb" />
          </div>

          <h1
            data-reveal-item
            :id="bannerTitleId"
            :class="[
              'hero-title font-display text-paper',
              titleClass ?? 'lg:font-semibold',
            ]"
          >
            {{ title }}
          </h1>
          <p v-if="description" data-reveal-item :class="['text-sm font-medium text-paper md:text-base', descriptionClass ?? 'max-w-xl']">
            {{ description }}
          </p>
        </div>
      </FadeReveal>

      <slot name="scroll-cue" />
    </div>

    <!-- Pulled up over the banner's bottom edge; normal flow resumes right
         after it, so nothing below needs absolute positioning to compensate.
         No z-index here (and no isolate on the section above): a stacking
         context would cap the console's popover panels below the fixed
         header's z-40, hiding the calendar behind them. -->
    <!-- Compact banners carry the booking bar, pulled up by half its height
         (56px bar below md, 92-94px from md) so it straddles the seam -->
    <BaseContainer
      v-if="$slots.console"
      size="xl"
      :class="['relative pb-10 sm:pb-12', isCompact ? '-mt-7 md:-mt-12' : '-mt-14 sm:-mt-12']"
    >
      <slot name="console" />
    </BaseContainer>
  </section>
</template>

<script setup lang="ts">
type PageBreadcrumbItem = {
  label: string
  to?: string
}

const props = withDefaults(defineProps<{
  title: string
  description?: string
  breadcrumb?: PageBreadcrumbItem[]
  image: string
  /** Compact hero: identical layout with a shorter banner image. */
  variant?: 'default' | 'compact'
  /** Optional classes overriding the default title size/weight. */
  titleClass?: string
  /** Optional classes overriding the default description width. */
  descriptionClass?: string
  /** Quicker banner content entrance. */
  isBrisk?: boolean
  /** Default variant only: shorter banner between the lg and xl breakpoints. */
  isShortOnLaptop?: boolean
  /** Default variant only: below md the banner fills the screen under the header. */
  isFullScreenOnPhones?: boolean
}>(), {
  variant: 'default',
})

const isCompact = computed(() => props.variant === 'compact')
// A screen-tall phone banner crops a wide photo to its height, so it needs far
// more pixels than the screen's width suggests
const imageSizes = computed(() => props.isFullScreenOnPhones
  ? 'xs:1920px md:100vw lg:100vw xl:2560px'
  : 'xs:100vw sm:100vw md:100vw lg:100vw xl:2560px')
const bannerTitleId = useId()
</script>