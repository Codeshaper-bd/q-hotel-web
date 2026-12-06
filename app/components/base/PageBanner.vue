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
      ref="bannerRef"
      :class="[
        'relative mt-[var(--header-height)] flex items-center justify-center overflow-hidden',
        // The console moves inside on phones, so its panels must not be clipped
        hasInsetConsole ? 'max-md:overflow-visible' : '',
        heightClass
          ? heightClass
          : isFullScreen
          ? 'h-[calc(100svh-var(--header-height))] min-h-[480px]'
          : isCompact
          ? isFullScreenOnPhones
            ? 'h-[calc(100svh-var(--header-height))] min-h-[340px] md:h-[420px] lg:h-[480px]'
            : 'h-[340px] sm:h-[420px] lg:h-[480px]'
          : [
              isFullScreenOnPhones
                ? 'h-[calc(100svh-var(--header-height))] md:h-[640px]'
                : 'h-[480px] sm:h-[640px]',
              isShortOnLaptop ? 'lg:h-[560px] xl:h-[800px]' : 'lg:h-[800px]',
            ],
        phoneBackdropClass,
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
        :class="['absolute inset-0', phoneImageClass]"
      />
      <div
        :class="['absolute inset-0', phoneImageClass ? 'bg-[#0F0F10]/20 md:bg-[#0F0F10]/40' : 'bg-[#0F0F10]/40']"
        aria-hidden="true"
      />

      <FadeReveal
        :stagger="isBrisk ? 0.08 : 0.12"
        :duration="isBrisk ? 0.8 : 1.1"
        :blur="6"
        :class="['relative z-10', hasInsetConsole ? 'max-md:z-auto max-md:w-full' : '']"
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
          <!-- Phones: the #console is teleported here, so breadcrumb, title and
               console centre in the banner as one group -->
          <div v-if="hasInsetConsole" ref="insetRef" class="mt-2 w-full md:hidden" />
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
    <Teleport v-if="$slots.console" :to="insetRef ?? 'body'" :disabled="!isInset">
      <BaseContainer
        size="xl"
        :class="[
          'relative',
          isInset
            ? '!px-0'
            : ['pb-10 sm:pb-12', isCompact ? '-mt-7 md:-mt-12' : '-mt-14 sm:-mt-12'],
        ]"
      >
        <slot name="console" />
      </BaseContainer>
    </Teleport>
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
  /** The banner fills the screen under the header at every width, matching
   *  the homepage hero's height. */
  isFullScreen?: boolean
  /** Replaces the banner's height classes entirely, for a page whose banner
   *  height depends on what hangs below it (e.g. facilities' highlight cards). */
  heightClass?: string
  /** Below md the banner fills the screen under the header. With a #console
   *  slot, that console moves inside the banner's foot. */
  isFullScreenOnPhones?: boolean
  /** Classes placing the photograph's subject on phones */
  phoneImageClass?: string
  /** Fill behind a photograph that does not cover the phone banner */
  phoneBackdropClass?: string
}>(), {
  variant: 'default',
})

const isCompact = computed(() => props.variant === 'compact')
// A screen-tall phone banner crops a wide photo to its height, so it needs far
// more pixels than the screen's width suggests
const imageSizes = computed(() => {
  if (props.phoneImageClass) return 'xs:200vw sm:200vw md:100vw lg:100vw xl:2560px'
  return props.isFullScreenOnPhones
    ? 'xs:1920px md:100vw lg:100vw xl:2560px'
    : 'xs:100vw sm:100vw md:100vw lg:100vw xl:2560px'
})
const bannerTitleId = useId()

const slots = useSlots()
const hasInsetConsole = computed(() => !!props.isFullScreenOnPhones && !!slots.console)
const bannerRef = ref<HTMLElement | null>(null)

const insetRef = ref<HTMLElement | null>(null)
const isPhone = ref(false)
const isInset = computed(() => isPhone.value && !!insetRef.value)

// A phone banner holding the console also needs the floating WhatsApp button
// out of its way
if (hasInsetConsole.value) {
  let phoneQuery: MediaQueryList | undefined
  const syncPhone = () => {
    isPhone.value = !(phoneQuery?.matches ?? true)
  }

  useCoversFloatingButton(bannerRef, isPhone)

  onMounted(() => {
    // The exact complement of Tailwind's `md`, so no width falls between
    phoneQuery = window.matchMedia('(min-width: 768px)')
    phoneQuery.addEventListener('change', syncPhone)
    syncPhone()
  })

  onBeforeUnmount(() => {
    phoneQuery?.removeEventListener('change', syncPhone)
  })
}
</script>