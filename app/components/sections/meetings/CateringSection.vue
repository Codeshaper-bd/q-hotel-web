<template>
  <!--
    Catering (Figma 6674:2820): centered title, a square photograph, a copper
    tagline, intro copy, five service highlights and a CTA.

    Scroll motion ("window shrink"): the photograph first appears as a
    screen-wide window raised to the section's top edge, so it covers the
    section's top spacing and the (hidden) title, then shrinks smoothly into
    its square slot while the image inside settles from a slight zoom; the
    top spacing opens up and the title fades in as it settles. The frame is scaled non-uniformly and the image inside is
    counter-scaled, so the picture never stretches. From md up the section
    pins once its top edge reaches the header; below md it is an
    unpinned scrub. Transforms only, so layout never shifts. Reduced-motion
    visitors get the settled layout, title included, with no motion.
  -->
  <section
    ref="sectionRef"
    aria-labelledby="catering-title"
    class="relative overflow-hidden bg-cream py-16 md:py-20 desktop:py-[100px]"
  >
    <BaseContainer size="xl" class="flex flex-col items-center text-center">
      <!-- Hidden (by the scroll motion only) until the photograph settles -->
      <div ref="titleRef">
        <BaseTitle id="catering-title">
          {{ title }}
        </BaseTitle>
      </div>

      <div
        ref="mediaRef"
        class="relative z-10 mt-8 size-[220px] overflow-hidden will-change-transform md:mt-10 md:size-[280px]"
      >
        <div ref="mediaImageRef" class="size-full will-change-transform">
          <!-- Requested at the photograph's native landscape size and high
               quality: it starts screen-wide (and slightly zoomed), so a
               square or softer source would visibly upscale. object-cover
               crops it into the square slot once settled. -->
          <BaseImage
            src="/images/meetings/catering/catering-hall.jpg"
            alt="An elegant banquet hall at Q Dhaka set with dining tables under coffered ceilings"
            :width="2993"
            :height="1637"
            :quality="90"
            sizes="xs:100vw sm:100vw md:100vw lg:100vw xl:100vw xxl:100vw"
          />
        </div>
      </div>

      <!-- Everything below the photograph; fades up as the photograph settles -->
      <div ref="detailsRef" class="flex flex-col items-center">
      <FadeReveal direction="up" class="mt-10 flex flex-col items-center md:mt-[58px]">
        <h3 class="font-display text-[1.75rem] font-normal leading-9 text-[#864926] md:text-4xl md:leading-[2.75rem]">
          Exceptional Taste. Every Occasion.
        </h3>
        <p class="mt-3.5 max-w-[814px] text-base font-[350] leading-[1.625rem] text-[#505155] md:text-lg">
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
            <!-- Icon placement follows each Figma icon frame (insets are
                 percentages, so the 80px phone size keeps the geometry) -->
            <div class="relative size-20 overflow-hidden md:size-[100px]">
              <div :class="['absolute', highlight.icon.frameClass]">
                <div :class="['absolute', highlight.icon.artClass]">
                  <img
                    :src="highlight.icon.src"
                    alt=""
                    :width="highlight.icon.width"
                    :height="highlight.icon.height"
                    loading="lazy"
                    class="block size-full max-w-none"
                  >
                </div>
              </div>
            </div>
            <p class="text-lg font-[350] leading-7 text-[#0F0F10] md:text-xl md:leading-[1.875rem]">
              {{ highlight.label }}
            </p>
          </FadeReveal>
        </li>
      </ul>

      <BaseArrowCta
        to="/contact"
        variant="gold"
        label-class="text-sm !font-medium leading-5"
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

/**
 * Line icons from Figma (6674:2820). `frameClass` places the artwork group in
 * its 100px icon frame, `artClass` lets the stroke overhang that group, and
 * width/height are the SVG's own root size.
 */
interface CateringIcon {
  src: string
  width: number
  height: number
  frameClass: string
  artClass: string
}

const ICON_DIR = '/images/meetings/catering'

/** Label widths follow the Figma frames so each label breaks onto two lines */
const highlights: { label: string, icon: CateringIcon, widthClass: string }[] = [
  {
    label: 'Tailored Menus',
    icon: { src: `${ICON_DIR}/icon-tailored-menus.svg`, width: 100, height: 100, frameClass: 'inset-0', artClass: 'inset-0' },
    widthClass: 'w-[120px]',
  },
  {
    label: 'Flexible Service Styles',
    icon: { src: `${ICON_DIR}/icon-service-styles.svg`, width: 100, height: 100, frameClass: 'inset-0', artClass: 'inset-0' },
    widthClass: 'w-[123px]',
  },
  {
    label: 'Dietary Considerations',
    icon: { src: `${ICON_DIR}/icon-dietary.svg`, width: 76, height: 85, frameClass: 'inset-[8.33%_12.5%]', artClass: 'inset-[-0.72%_-0.8%]' },
    widthClass: 'w-[136px]',
  },
  {
    label: 'Personalized Dining Experiences',
    icon: { src: `${ICON_DIR}/icon-dining-experience.svg`, width: 85, height: 72, frameClass: 'inset-[16.67%_8.33%_12.5%_8.33%]', artClass: 'inset-[-0.85%_-0.72%]' },
    widthClass: 'w-[174px]',
  },
  {
    label: 'Expert Culinary Team',
    icon: { src: `${ICON_DIR}/icon-culinary-team.svg`, width: 68, height: 85, frameClass: 'inset-[8.33%_16.67%_8.32%_16.67%]', artClass: 'inset-[-0.72%_-0.9%]' },
    widthClass: 'w-[128px]',
  },
]

const sectionRef = ref<HTMLElement | null>(null)
const titleRef = ref<HTMLElement | null>(null)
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

/** Untransformed distance from `ancestor`'s top edge to `element`'s */
function offsetWithin(element: HTMLElement, ancestor: HTMLElement) {
  let top = 0
  let current: HTMLElement | null = element
  while (current && current !== ancestor) {
    top += current.offsetTop
    current = current.offsetParent as HTMLElement | null
  }
  return top
}

/**
 * Scrubs the frame from `measureStart()` down to its square slot. The frame
 * scales non-uniformly from its top edge; the image inside is counter-scaled
 * to always cover the frame at a uniform scale, so it never distorts. The
 * frame also starts raised to the section's top edge, covering its top
 * spacing and the hidden title, and settles back into its slot as the title
 * fades in.
 */
function createWindowShrink(
  section: HTMLElement,
  media: HTMLElement,
  image: HTMLElement,
  title: HTMLElement,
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
  const setMediaY = gsap.quickSetter(media, 'y', 'px')
  const setImageScaleX = gsap.quickSetter(image, 'scaleX')
  const setImageScaleY = gsap.quickSetter(image, 'scaleY')
  const state = { progress: 0 }
  let startScale = { x: 1, y: 1 }
  let startY = 0

  const measure = () => {
    // offsetWidth/Height ignore transforms: always the settled slot size
    const start = measureStart()
    startScale = {
      x: Math.max(1, start.width / media.offsetWidth),
      y: Math.max(1, start.height / media.offsetHeight),
    }
    // Raise the frame from its slot up to the section's top edge
    startY = -offsetWithin(media, section)
  }

  const render = () => {
    const scaleX = gsap.utils.interpolate(startScale.x, 1, state.progress)
    const scaleY = gsap.utils.interpolate(startScale.y, 1, state.progress)
    const cover = Math.max(scaleX, scaleY) * gsap.utils.interpolate(START_ZOOM, 1, state.progress)
    setMediaScaleX(scaleX)
    setMediaScaleY(scaleY)
    setMediaY(gsap.utils.interpolate(startY, 0, state.progress))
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

  // The title stays hidden under the large photograph until it has settled
  gsap.set(title, { autoAlpha: 0 })

  timeline.to(state, {
    progress: 1,
    ease: 'power2.inOut',
    duration: 1,
    onUpdate: render,
  })

  timeline.to(title, { autoAlpha: 1, ease: 'power2.out', duration: 0.2 }, 0.8)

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
  const title = titleRef.value
  const details = detailsRef.value ?? undefined
  if (!section || !media || !image || !title || !gsap || !ScrollTrigger || prefersReducedMotion.value) {
    return
  }

  const mediaMatcher = gsap.matchMedia()
  addCleanup(() => mediaMatcher.revert())

  // The per-frame quickSetter writes happen outside the gsap context, so
  // clear them explicitly whenever a breakpoint's setup is torn down
  const clearTransforms = () => gsap.set([media, image], { clearProps: 'transform' })

  // md+: once the section's top edge is just below the fixed header it pins,
  // and the photograph shrinks from a screen-wide window filling the rest of
  // the viewport into its square slot.
  mediaMatcher.add('(min-width: 768px)', () => {
    const context = createContext(() => {
      createWindowShrink(
        section,
        media,
        image,
        title,
        () => ({
          width: section.clientWidth,
          height: window.innerHeight - headerHeight(),
        }),
        {
          trigger: section,
          start: () => `top top+=${headerHeight()}`,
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

  // Below md: no pin. The photograph starts as a screen-wide 4:3 window and
  // shrinks into its slot as it travels up the viewport.
  mediaMatcher.add('(max-width: 767px)', () => {
    const context = createContext(() => {
      createWindowShrink(
        section,
        media,
        image,
        title,
        () => {
          const width = section.clientWidth
          return { width, height: width * 0.75 }
        },
        {
          trigger: section,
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
