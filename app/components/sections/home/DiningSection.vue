<template>
  <!--
    Dining showcase: a full-viewport (100svh) image stage that the scroll pins,
    stepping through one outlet at a time. The photographs simply
    crossfade in place (no scale — the frame swaps at the same size) while the
    copy fades and slides out, gives the swap a beat to settle, then the next
    outlet's copy fades/slides in. Everything is scrub-synced to scroll, so
    nothing moves while the page is still.

    Composes <section> directly (not BaseSection) because the stage must bleed
    to both viewport edges while the copy stays on the xl container grid.

    Below lg (phones and tablets) the outlets are a horizontal swipe slider
    with circular previous/next buttons: no pin, all copy still in the HTML.
    Reduced-motion visitors on large screens get plain stacked panels.
  -->
  <section
    id="dining"
    ref="sectionRef"
    aria-labelledby="dining-title"
    class="relative isolate overflow-hidden bg-night text-paper"
  >
    <h2 id="dining-title" class="sr-only">Dining at Q Hotel</h2>

    <!-- Wrapper holds the slider buttons, which must not scroll with the slides -->
    <div class="relative">
    <div
      ref="stageRef"
      class="dining-stage relative flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] lg:block lg:snap-none lg:overflow-visible [&::-webkit-scrollbar]:hidden"
      @scroll.passive="onStageScroll"
    >
      <article
        v-for="(venue, venueIndex) in restaurants"
        :key="venue.id"
        class="dining-slide relative min-h-[100svh] w-full shrink-0 snap-center lg:w-auto lg:shrink motion-safe:lg:absolute motion-safe:lg:inset-0 motion-safe:lg:min-h-0"
        :class="{ 'pointer-events-none': isSlideInert(venueIndex) }"
        :aria-hidden="isSlideInert(venueIndex) ? 'true' : undefined"
      >
        <div
          :data-dining-media="venueIndex"
          class="absolute inset-0 overflow-hidden bg-night"
        >
          <BaseImage
            :src="backgroundImage(venue).src"
            :alt="backgroundImage(venue).alt"
            :width="2560"
            :height="1440"
            :quality="95"
            sizes="xs:100vw sm:100vw md:100vw lg:100vw xl:100vw xxl:100vw"
            data-dining-photo
            class="absolute inset-0"
          />
          <!-- Figma "Rectangle 6857": 411px of 780px, #060C14 100% -> 0% -->
          <div
            class="pointer-events-none absolute inset-x-0 bottom-0 h-[53%] bg-gradient-to-t from-[#060C14] to-[#060C14]/0"
            aria-hidden="true"
          />
        </div>

        <!-- Floating card: paper panel anchored to the container's right edge,
             as in the Figma. Fades with its slide via data-dining-copy. -->
        <div class="absolute inset-0 flex items-end">
          <BaseContainer size="xl">
            <div class="flex justify-end pb-16 md:pb-20 desktop:pb-[100px]">
              <div
                :data-dining-copy="venueIndex"
                class="flex w-full max-w-[540px] flex-col items-center bg-[#FDFBF7] p-6 text-center sm:p-8"
              >
                <h3
                  data-dining-piece
                  class="font-display text-2xl font-normal leading-8 text-[#6C3E22]"
                >
                  {{ venue.name }}
                </h3>
                <p data-dining-piece class="mt-8 line-clamp-6 text-sm leading-5 text-[#373737]">
                  {{ venue.description }}
                </p>
                <!-- Each CTA lands on its own outlet's card on the dining page,
                     keyed to the same slug used by DiningCard -->
                <NuxtLink
                  data-dining-piece
                  :to="`/dining#${venue.slug}`"
                  :tabindex="isSlideInert(venueIndex) ? -1 : 0"
                  class="group mt-8 inline-flex items-center gap-1 border-b border-[#6C3E22] pb-0.5 text-sm font-medium uppercase text-[#6C3E22] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6C3E22]"
                >
                  Explore Now
                  <svg
                    class="size-3.5 transition-transform duration-fast group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M7 17L17 7M9 7h8v8"
                    />
                  </svg>
                </NuxtLink>
              </div>
            </div>
          </BaseContainer>
        </div>
      </article>

      <!-- Position dots: only meaningful while the stage is pinned. The row is
           pointer-transparent; only the buttons take clicks, above the overlay
           and the slides. Each scrolls the pin to its outlet's step. -->
      <div
        class="pointer-events-none absolute inset-x-0 bottom-6 z-20 hidden justify-center motion-safe:lg:flex"
      >
        <button
          v-for="(venue, venueIndex) in restaurants"
          :key="venue.id"
          type="button"
          class="pointer-events-auto flex size-6 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFA558]"
          :aria-label="`Show ${venue.name}`"
          :aria-current="venueIndex === activeIndex ? 'true' : undefined"
          @click="goToVenue(venueIndex)"
        >
          <span
            :class="[
              'size-2 rounded-full transition-colors duration-fast',
              venueIndex === activeIndex ? 'bg-[#DFA558]' : 'bg-paper/70',
            ]"
          />
        </button>
      </div>
    </div>

    <!-- Slider controls, below lg only. Real buttons: keyboard-reachable -->
    <div
      v-if="restaurants.length > 1"
      class="pointer-events-none absolute inset-x-3 top-[30%] z-20 flex justify-between lg:hidden"
    >
      <button
        type="button"
        class="pointer-events-auto flex size-11 items-center justify-center rounded-full bg-paper/90 text-[#6C3E22] shadow-md transition-colors duration-fast hover:bg-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFA558] disabled:pointer-events-none disabled:opacity-40"
        aria-label="Previous restaurant"
        :disabled="activeIndex === 0"
        @click="slideBy(-1)"
      >
        <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <button
        type="button"
        class="pointer-events-auto flex size-11 items-center justify-center rounded-full bg-paper/90 text-[#6C3E22] shadow-md transition-colors duration-fast hover:bg-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFA558] disabled:pointer-events-none disabled:opacity-40"
        aria-label="Next restaurant"
        :disabled="activeIndex === restaurants.length - 1"
        @click="slideBy(1)"
      >
        <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import type { Restaurant } from "#shared/types/restaurant";

const props = defineProps<{
  /** At least one restaurant; the page hides the section otherwise */
  restaurants: Restaurant[];
}>();

/** The third photo is the admin's wide one; the first (a near-square collage
 *  shot) stands in when there is no third */
function backgroundImage(restaurant: Restaurant) {
  return restaurant.images[2] ?? restaurant.images[0]!;
}

const sectionRef = ref<HTMLElement | null>(null);
const stageRef = ref<HTMLElement | null>(null);

// First look: each outlet card's heading, description and link sweep in as a
// wave (see useWaveReveal). It animates the pieces INSIDE the cards, never the
// cards themselves, which the pinned scroll timeline owns. The card sits at the
// stage's bottom edge, so the offset is 0.
useWaveReveal(sectionRef, "[data-dining-piece]", { offset: 0 });

// First look, photographs: they settle in with a small drift (a touch larger
// and lower, easing to rest) so the stage arrives with the same softness as
// the card wave and the sections above. Only the <img> inside each media layer
// moves; the layer itself (autoAlpha) belongs to the pinned scroll timeline.
// The 1.08 overscale keeps the drift from ever exposing the frame's edges.
let cancelPhotoWatch: (() => void) | undefined;
let photoTween: gsap.core.Tween | undefined;

onMounted(() => {
  const section = sectionRef.value;
  if (!section || !gsap || prefersReducedMotion.value) {
    return;
  }

  const photos = Array.from(
    section.querySelectorAll<HTMLElement>("[data-dining-photo]"),
  );
  if (photos.length === 0) {
    return;
  }

  gsap.set(photos, { autoAlpha: 0, scale: 1.08, y: 32 });

  // Scroll-position based (whenReached): a fast scroll past the section still
  // shows the photographs at once instead of leaving them hidden
  cancelPhotoWatch = whenReached(
    section,
    (isPastViewport) => {
      if (isPastViewport) {
        gsap.set(photos, { clearProps: "transform,opacity,visibility" });
        return;
      }

      photoTween = gsap.to(photos, {
        autoAlpha: 1,
        scale: 1,
        y: 0,
        duration: 1.6,
        ease: "power3.out",
        // Leave no inline transform on the photographs once they have settled
        onComplete: () => {
          gsap.set(photos, { clearProps: "transform,opacity,visibility" });
        },
      });
    },
    0.1,
  );
});

onBeforeUnmount(() => {
  cancelPhotoWatch?.();
  photoTween?.kill();
});

const activeIndex = ref(0);
/** True once the slides are stacked on top of each other, so only one shows */
const isStageStacked = ref(false);

const { gsap, createContext, prefersReducedMotion } = useGsap();
const { addCleanup } = useAnimationCleanup();
const nuxtApp = useNuxtApp();
const lenis = nuxtApp.$lenis as Lenis | undefined;
const ScrollTrigger = nuxtApp.$ScrollTrigger as
  | typeof ScrollTriggerType
  | undefined;

/** The pin's ScrollTrigger; null whenever the pinned stage isn't running */
let pinTrigger: ScrollTriggerType | null = null;

/** Scrolls the pinned stage to the outlet's step (snap then settles it) */
function goToVenue(index: number) {
  if (!pinTrigger || props.restaurants.length < 2) {
    return;
  }

  const progress = index / (props.restaurants.length - 1);
  const targetScroll =
    pinTrigger.start + (pinTrigger.end - pinTrigger.start) * progress;

  // Lenis owns smooth scrolling: a native scrollTo would be overridden by any
  // wheel momentum still in flight
  if (lenis) {
    lenis.scrollTo(targetScroll);
    return;
  }

  window.scrollTo({
    top: targetScroll,
    behavior: prefersReducedMotion.value ? "auto" : "smooth",
  });
}

// ─── Slider (below lg) ──────────────────────────────────────────────
/** Follows the swipe: the slide whose left edge is nearest the viewport's.
 *  Does nothing at lg+, where the stage doesn't scroll sideways. */
function onStageScroll() {
  const stage = stageRef.value;
  if (!stage || stage.scrollWidth <= stage.clientWidth + 1) {
    return;
  }
  activeIndex.value = Math.round(stage.scrollLeft / stage.clientWidth);
}

function slideBy(direction: 1 | -1) {
  const stage = stageRef.value;
  if (!stage) {
    return;
  }
  stage.scrollBy({
    left: direction * stage.clientWidth,
    behavior: prefersReducedMotion.value ? "auto" : "smooth",
  });
}

/** Hidden from assistive tech and taken out of the tab order while covered */
function isSlideInert(index: number) {
  return isStageStacked.value && index !== activeIndex.value;
}

onMounted(async () => {
  await nextTick();

  const sectionElement = sectionRef.value;
  const stageElement = stageRef.value;

  if (
    !sectionElement ||
    !stageElement ||
    !gsap ||
    !ScrollTrigger ||
    prefersReducedMotion.value
  ) {
    return;
  }

  const mediaMatcher = gsap.matchMedia();

  // The pinned stage only exists on large screens; narrower viewports keep the
  // readable stacked panels
  mediaMatcher.add("(min-width: 1024px)", () => {
    const context = createContext(() => {
      const mediaLayers = gsap.utils.toArray<HTMLElement>(
        "[data-dining-media]",
        stageElement,
      );
      const copyLayers = gsap.utils.toArray<HTMLElement>(
        "[data-dining-copy]",
        stageElement,
      );

      if (mediaLayers.length < 2) {
        return;
      }

      const stepCount = mediaLayers.length - 1;

      // Only the first outlet's photograph is visible at rest; the rest fade
      // in at the same size (no scale, no zoom — the image never grows).
      gsap.set(mediaLayers, {
        autoAlpha: (index: number) => (index === 0 ? 1 : 0),
      });
      copyLayers.forEach((layer, index) => {
        gsap.set(layer, {
          autoAlpha: index === 0 ? 1 : 0,
          y: index === 0 ? 0 : 32,
        });
      });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: sectionElement,
          // The stage fills the whole viewport; the fixed header overlays it
          start: "top top",
          end: () => `+=${mediaLayers.length * window.innerHeight * 0.8}`,
          pin: true,
          scrub: 0.8,
          // Always settle on a whole outlet, never mid-crossfade
          snap: {
            snapTo: 1 / stepCount,
            duration: { min: 0.25, max: 0.6 },
            ease: "power2.out",
          },
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            activeIndex.value = Math.min(
              props.restaurants.length - 1,
              Math.max(0, Math.round(self.progress * stepCount)),
            );
          },
        },
      });

      for (let index = 1; index < mediaLayers.length; index += 1) {
        const step = index - 1;

        timeline
          // Copy leaves first, so the frame change reads as a shift in mood
          // rather than a jump
          .to(
            copyLayers[step] as HTMLElement,
            {
              autoAlpha: 0,
              y: -32,
              duration: 0.4,
              ease: "power2.in",
            },
            step,
          )
          // Photographs crossfade in place: outgoing fades out, incoming
          // fades in — same size throughout, no scale (still scrub-synced
          // to scroll, so nothing moves while the page is still).
          .to(
            mediaLayers[step] as HTMLElement,
            {
              autoAlpha: 0,
              duration: 0.9,
              ease: "power1.inOut",
            },
            step + 0.15,
          )
          .to(
            mediaLayers[index] as HTMLElement,
            {
              autoAlpha: 1,
              duration: 1,
              ease: "power1.inOut",
            },
            step + 0.15,
          )
          // ...and the new copy arrives as the frame settles into place
          .to(
            copyLayers[index] as HTMLElement,
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.55,
              ease: "power2.out",
            },
            step + 0.45,
          );
      }
    }, sectionElement);

    isStageStacked.value = true;
    pinTrigger = ScrollTrigger.getAll().find(
      (trigger) => trigger.trigger === sectionElement && trigger.pin,
    ) ?? null;

    return () => {
      pinTrigger = null;
      isStageStacked.value = false;
      context?.revert();
    };
  });

  addCleanup(() => mediaMatcher.revert());
});
</script>

<style scoped>
/* Pinned full-viewport stage: the photograph fills the entire screen and the
   fixed header overlays it. Only where the pin actually runs — mobile and
   reduced motion keep the stacked panels in normal flow. */
@media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
  .dining-stage {
    position: relative;
    height: 100svh;
    overflow: hidden;
  }

  .dining-slide {
    height: 100%;
    width: 100%;
  }
}
</style>
