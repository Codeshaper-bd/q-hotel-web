<template>
  <!--
    Catering (Figma 6606:3): centered title, a square photograph, a copper
    tagline, intro copy, five service highlights and a CTA.

    Scroll motion ("window shrink"): the photograph first appears as a wide
    landscape window beneath the title, then shrinks smoothly into its square
    slot while the image inside settles from a slight zoom. The frame is
    scaled non-uniformly and the image inside is counter-scaled, so the
    picture never stretches. From md up the section pins once the photograph
    reaches the top of the viewport (the title scrolls away normally); below
    md it is an unpinned scrub. Transforms only, so layout never shifts.
    Reduced-motion visitors get the settled layout with no motion.
  -->
  <section
    ref="sectionRef"
    aria-labelledby="catering-title"
    class="relative overflow-hidden bg-cream py-16 md:py-20 desktop:py-[100px]"
  >
    <BaseContainer size="xl" class="flex flex-col items-center text-center">
      <BaseTitle id="catering-title">
        {{ title }}
      </BaseTitle>

      <div
        ref="mediaRef"
        class="relative z-10 mt-8 size-[220px] overflow-hidden will-change-transform md:mt-10 md:size-[280px]"
      >
        <div ref="mediaImageRef" class="size-full will-change-transform">
          <BaseImage
            src="/images/meetings/catering/catering-hall.jpg"
            alt="An elegant banquet hall at Q Dhaka set with dining tables under coffered ceilings"
            :width="1400"
            :height="1400"
            sizes="xs:100vw sm:100vw md:100vw lg:100vw xl:100vw"
          />
        </div>
      </div>

      <!-- Everything below the photograph; fades up as the photograph settles -->
      <div ref="detailsRef" class="flex flex-col items-center">
      <FadeReveal direction="up" class="mt-10 flex flex-col items-center md:mt-[58px]">
        <h3 class="font-display text-[1.75rem] font-normal leading-9 text-[#864926] md:text-4xl md:leading-[2.75rem]">
          Exceptional Taste. Every Occasion.
        </h3>
        <p class="mt-3.5 max-w-[814px] text-base leading-[1.625rem] text-[#505155] md:text-lg">
          From intimate meetings to grand celebrations, our culinary team thoughtfully crafts menus to complement every occasion at Q Dhaka. Each dining experience is tailored to your event's schedule, service style, guest count and dietary requirements.
        </p>
      </FadeReveal>

      <ul class="mt-14 flex flex-wrap items-start justify-center gap-x-10 gap-y-10 md:mt-[100px] md:gap-x-16 xl:gap-x-[120px]">
        <li
          v-for="(highlight, index) in highlights"
          :key="highlight.label"
          :class="['flex flex-col items-center gap-3.5', highlight.widthClass]"
        >
          <FadeReveal :distance="20" :delay="index * 0.06" class="flex flex-col items-center gap-3.5">
            <div class="size-20 md:size-[100px]">
              <BaseImage
                :src="highlight.icon"
                alt=""
                :width="100"
                :height="100"
                sizes="xs:80px md:100px"
                fit="contain"
              />
            </div>
            <p class="text-lg leading-7 text-[#0F0F10] md:text-xl md:leading-[1.875rem]">
              {{ highlight.label }}
            </p>
          </FadeReveal>
        </li>
      </ul>

      <BaseArrowCta
        to="/contact"
        variant="gold"
        label-class="text-sm font-medium leading-5"
        class="mt-12"
      >
        Explore Our Catering Menu
      </BaseArrowCta>
      </div>
    </BaseContainer>
  </section>
</template>

<script setup lang="ts">
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger'

withDefaults(defineProps<{
  title?: string
}>(), {
  title: 'Catering',
})

/** Label widths follow the Figma frames so each label breaks onto two lines */
const highlights = [
  { label: 'Tailored Menus', icon: '/images/meetings/catering/icon-tailored-menus.png', widthClass: 'w-[120px]' },
  { label: 'Flexible Service Styles', icon: '/images/meetings/catering/icon-service-styles.png', widthClass: 'w-[123px]' },
  { label: 'Dietary Considerations', icon: '/images/meetings/catering/icon-dietary.png', widthClass: 'w-[136px]' },
  { label: 'Personalized Dining Experiences', icon: '/images/meetings/catering/icon-dining-experience.png', widthClass: 'w-[174px]' },
  { label: 'Expert Culinary Team', icon: '/images/meetings/catering/icon-culinary-team.png', widthClass: 'w-[128px]' },
] as const

const sectionRef = ref<HTMLElement | null>(null)
const mediaRef = ref<HTMLElement | null>(null)
const mediaImageRef = ref<HTMLElement | null>(null)
const detailsRef = ref<HTMLElement | null>(null)

const { gsap, createContext, prefersReducedMotion } = useGsap()
const { addCleanup } = useAnimationCleanup()
const ScrollTrigger = useNuxtApp().$ScrollTrigger as typeof ScrollTriggerType | undefined

/** Size of the wide window the photograph starts as, in px */
interface WindowSize {
  width: number
  height: number
}

/** Extra zoom on the image at the start, settling to 1 */
const START_ZOOM = 1.12

/** Where the fixed header ends on screen, below the promo bar while it shows
 *  (--header-height and the header's own height both leave the bar out) */
function headerHeight() {
  return document.querySelector('header')?.getBoundingClientRect().bottom ?? readHeaderHeight()
}

/**
 * Scrubs the frame from `measureStart()` down to its square slot. The frame
 * scales non-uniformly from its top edge; the image inside is counter-scaled
 * to always cover the frame at a uniform scale, so it never distorts.
 */
function createWindowShrink(
  media: HTMLElement,
  image: HTMLElement,
  measureStart: () => WindowSize,
  scrollTrigger: ScrollTrigger.Vars,
  /** Content below the photograph, faded in over the last stretch */
  details?: HTMLElement,
) {
  if (!gsap) {
    return
  }

  const setMediaScaleX = gsap.quickSetter(media, 'scaleX')
  const setMediaScaleY = gsap.quickSetter(media, 'scaleY')
  const setImageScaleX = gsap.quickSetter(image, 'scaleX')
  const setImageScaleY = gsap.quickSetter(image, 'scaleY')
  const state = { progress: 0 }
  let startScale = { x: 1, y: 1 }

  const measure = () => {
    // offsetWidth/Height ignore transforms: always the settled slot size
    const start = measureStart()
    startScale = {
      x: Math.max(1, start.width / media.offsetWidth),
      y: Math.max(1, start.height / media.offsetHeight),
    }
  }

  const render = () => {
    const scaleX = gsap.utils.interpolate(startScale.x, 1, state.progress)
    const scaleY = gsap.utils.interpolate(startScale.y, 1, state.progress)
    const cover = Math.max(scaleX, scaleY) * gsap.utils.interpolate(START_ZOOM, 1, state.progress)
    setMediaScaleX(scaleX)
    setMediaScaleY(scaleY)
    setImageScaleX(cover / scaleX)
    setImageScaleY(cover / scaleY)
  }

  gsap.set(media, { transformOrigin: '50% 0%' })
  gsap.set(image, { transformOrigin: '50% 50%' })
  measure()
  render()

  const timeline = gsap.timeline({
    scrollTrigger: {
      ...scrollTrigger,
      onRefresh: () => {
        measure()
        render()
      },
    },
  })

  timeline.to(state, {
    progress: 1,
    ease: 'power2.inOut',
    duration: 1,
    onUpdate: render,
  })

  // The content below sits under the large photograph; reveal it only once
  // the photograph has nearly settled, so the two never visibly overlap
  if (details) {
    timeline.fromTo(
      details,
      { autoAlpha: 0, y: 48 },
      { autoAlpha: 1, y: 0, ease: 'power2.out', duration: 0.3 },
      0.75,
    )
  }
}

onMounted(async () => {
  await nextTick()

  const section = sectionRef.value
  const media = mediaRef.value
  const image = mediaImageRef.value
  const details = detailsRef.value ?? undefined
  if (!section || !media || !image || !gsap || !ScrollTrigger || prefersReducedMotion.value) {
    return
  }

  const mediaMatcher = gsap.matchMedia()
  addCleanup(() => mediaMatcher.revert())

  // The per-frame quickSetter writes happen outside the gsap context, so
  // clear them explicitly whenever a breakpoint's setup is torn down
  const clearTransforms = () => gsap.set([media, image], { clearProps: 'transform' })

  // md+: the title scrolls away normally. Once the photograph's top edge is
  // just below the fixed header the section pins, and the photograph shrinks
  // from a window filling the rest of the viewport into its square slot.
  mediaMatcher.add('(min-width: 768px)', () => {
    const gap = 40
    const context = createContext(() => {
      createWindowShrink(
        media,
        image,
        () => ({
          width: Math.min(section.clientWidth - 64, 1656),
          height: window.innerHeight - headerHeight() - gap * 2,
        }),
        {
          trigger: media,
          start: () => `top top+=${headerHeight() + gap}`,
          end: '+=130%',
          pin: section,
          scrub: 1,
          invalidateOnRefresh: true,
        },
        details,
      )
    }, section)

    return () => {
      context?.revert()
      clearTransforms()
    }
  })

  // Below md: no pin. The photograph starts as a wide 4:3 window and shrinks
  // into its slot as it travels up the viewport.
  mediaMatcher.add('(max-width: 767px)', () => {
    const context = createContext(() => {
      createWindowShrink(
        media,
        image,
        () => {
          const width = section.clientWidth - 40
          return { width, height: width * 0.75 }
        },
        {
          trigger: media,
          start: 'top 90%',
          end: 'top 30%',
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      )
    }, section)

    return () => {
      context?.revert()
      clearTransforms()
    }
  })
})
</script>
