<template>
  <section
    id="hero"
    ref="sectionRef"
    aria-labelledby="home-title"
    class="relative z-30 flex h-[100svh] flex-col justify-end bg-night text-paper max-md:has-[[role=dialog]]:z-[39]"
  >
    <!-- The clip lives here, not on the section, so booking panels are never
         cut off -->
    <div aria-hidden="true" class="absolute inset-0 overflow-hidden">
      <div ref="bgRef" class="hero-backdrop absolute inset-0">
        <!-- Served at native resolution and high quality: the entrance animation
             holds the image at up to 1.12x scale, so a smaller/softer source
             would visibly upscale and lose sharpness. -->
        <BaseImage
          :src="photo.src"
          alt=""
          :width="photo.width"
          :height="photo.height"
          :quality="90"
          sizes="xs:220vw sm:220vw md:100vw lg:100vw xl:100vw xxl:100vw"
          priority
          :class="photo.class"
        />

        <!-- Phone / tablet follow the Figma frames (clear sky, then a 0.7 black
             shelf behind the copy and booking bar); xl keeps the longer ramp -->
        <div
          aria-hidden="true"
          class="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_36%,rgba(0,0,0,0.6)_52%,rgba(0,0,0,0.75)_100%)] md:bg-[linear-gradient(180deg,rgba(0,0,0,0)_45.89%,rgba(0,0,0,0.7)_69.601%)] xl:bg-[linear-gradient(180deg,rgba(0,0,0,0)_35%,rgba(0,0,0,0.55)_65%,#000_94.559%)]"
        />
      </div>
    </div>

    <BaseContainer size="xl" class="relative w-full !px-4 pb-10 pt-32 md:!px-8 xl:pb-[68px] [@media(max-height:600px)]:!pb-4 [@media(max-height:600px)]:pt-0">
      <div class="relative grid grid-cols-12 gap-3">
        <div ref="textRef" class="col-span-12 xl:col-span-5 2xl:col-span-6 text-center xl:text-left xl:mb-[44px] xl:w-[700px]">
          <div class="overflow-hidden pb-2">
            <h1
              id="home-title"
              ref="headlineRef"
              class="font-display text-[clamp(14px,4.4vw,21px)] font-normal uppercase leading-tight md:max-w-[560px] md:text-[28px] md:leading-7 xl:max-w-[700px] xl:text-[32px] xl:leading-8 mx-auto xl:mx-0"
            >
              {{ title }}
            </h1>
          </div>
          <p
            v-if="subtitle"
            ref="leadRef"
            class="mt-2 mx-auto [@media(max-height:600px)]:hidden max-w-[398px] text-sm font-light leading-5 md:max-w-[643px] md:text-base md:font-normal md:leading-6 xl:mx-0 xl:max-w-[735px] xl:text-lg xl:leading-[26px]"
          >
            {{ subtitle }}
          </p>
          <!-- Figma: translucent navy-gradient pill (the photo shows through) with
               no fixed border, only a champagne light orbiting its edge -->
          <address
            ref="locationRef"
            class="animated-border-loop relative mt-4 inline-flex max-w-full items-center gap-1.5 rounded-full bg-[linear-gradient(98deg,rgba(6,12,20,0.5)_-6.74%,rgba(19,51,93,0.5)_110.78%)] px-4 py-2 text-left text-sm font-[350] not-italic leading-5 text-sand md:h-12 md:py-0 md:text-base md:leading-6 xl:mt-3.5 [@media(max-height:600px)]:hidden"
          >
            <span class="flex h-[18px] w-[18px] shrink-0 items-center justify-center">
              <img
                src="/images/icons/hero-location.svg"
                alt=""
                width="13"
                height="16"
                class="h-4 w-[13px]"
              >
            </span>
            <span>{{ HOTEL_ADDRESS }}</span>
          </address>
        </div>

        <div
          ref="consoleRef"
          class="mt-6 w-full col-span-12 xl:col-span-7 2xl:col-span-6 self-end xl:mt-10 max-w-4xl mx-auto xl:max-w-none xl:mx-0"
        >
          <HeroBookingSearch
            compact
            :popover-direction="isPhone ? 'up' : undefined"
            :keep-below-header="isPhone"
            @search="handleSearch"
          />
        </div>
      </div>
    </BaseContainer>
  </section>
</template>

<script setup lang="ts">
import type { HeroSectionContent } from "#shared/types/hero";
import type { BookingSearchQuery } from "~/types/booking";
import { toBookingRouteQuery } from "#imports";

const props = defineProps<{
  /** Admin-managed copy and photograph; null shows the built-in hero */
  content: HeroSectionContent | null;
}>();

const FALLBACK_TITLE =
  "A new hospitality destination where glamour meets tranquility";
const FALLBACK_SUBTITLE =
  "A refined stay for today’s business traveler, combining effortless convenience, exceptional comfort, and thoughtful services for work and relaxation";
const HOTEL_ADDRESS =
  "300 Feet Purbachal Road, Shornali Abashon Prokolpo, Dhaka 1229";
/** The crop classes are tuned to where the building sits in this photograph */
const FALLBACK_PHOTO = {
  src: "/images/hero/q-hotel-hero-v3.jpg",
  width: 3346,
  height: 1880,
  class:
    "hero-photo h-full w-full md:object-[center_68%] xl:-translate-y-[6%] xl:object-[center_20%]",
};

const title = computed(() => props.content?.title ?? FALLBACK_TITLE);
const subtitle = computed(() =>
  props.content ? props.content.subtitle : FALLBACK_SUBTITLE,
);
const photo = computed(() => {
  const image = props.content?.image;
  if (!image) return FALLBACK_PHOTO;
  return {
    src: image.url,
    width: image.width ?? FALLBACK_PHOTO.width,
    height: image.height ?? FALLBACK_PHOTO.height,
    // The crop is tuned to this building photograph, which is what the admin
    // serves (under its own storage filename, so the name can't be matched)
    class: FALLBACK_PHOTO.class,
  };
});

const sectionRef = ref<HTMLElement | null>(null);
const bgRef = ref<HTMLElement | null>(null);
const headlineRef = ref<HTMLElement | null>(null);
const leadRef = ref<HTMLElement | null>(null);
const consoleRef = ref<HTMLElement | null>(null);
const locationRef = ref<HTMLElement | null>(null);
const { gsap, createContext, prefersReducedMotion } = useGsap();
/** Flips true as the preloader's curtains open (see AppPreloader) */
const isPreloaderComplete = useState("preloader-complete", () => false);

useCoversFloatingButton(sectionRef);

/** On phones the booking panels open upward, kept clear of the header */
const isPhone = ref(false);
let phoneQuery: MediaQueryList | undefined;

function syncPhone() {
  isPhone.value = phoneQuery?.matches ?? false;
}

onMounted(() => {
  phoneQuery = window.matchMedia("(max-width: 767px)");
  phoneQuery.addEventListener("change", syncPhone);
  syncPhone();
});

onBeforeUnmount(() => {
  phoneQuery?.removeEventListener("change", syncPhone);
});

onMounted(() => {
  if (
    !sectionRef.value ||
    !bgRef.value ||
    !headlineRef.value ||
    !consoleRef.value ||
    !gsap ||
    prefersReducedMotion.value
  ) {
    return;
  }

  // Turn the plain text into word spans — visually identical at rest, but it
  // lets each word rise through its own mask. Skipped under reduced motion.
  const sectionElement = sectionRef.value;
  const headlineWords = splitIntoWords(headlineRef.value, true);
  const leadWords = leadRef.value
    ? splitIntoWords(leadRef.value, false)
    : [];

  // Park every layer in its starting pose right away (the preloader still
  // covers the page), so nothing flashes before the entrance plays.
  gsap.set(bgRef.value, { scale: 1.12 });
  gsap.set(consoleRef.value, { autoAlpha: 0, y: 32 });
  if (locationRef.value) gsap.set(locationRef.value, { autoAlpha: 0, y: 12 });
  gsap.set(headlineWords, { yPercent: 110, autoAlpha: 0 });
  if (leadWords.length) gsap.set(leadWords, { autoAlpha: 0, y: 14 });

  // A quiet, cinematic arrival — not a scroll journey: the hero is fully
  // usable the instant it paints, and this just softens the first frames.
  // It starts only once the preloader's curtains open, so the visitor
  // actually sees it.
  const playEntrance = () => createContext(() => {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    // The photograph arrives slightly oversized and breathes into rest — a
    // subtle Ken Burns settle that keeps the first frame cinematic.
    tl.to(bgRef.value, { scale: 1, duration: 2.4, ease: "power2.out" }, 0);
    tl.to(consoleRef.value, { autoAlpha: 1, y: 0, duration: 1 }, 1);
    if (locationRef.value) {
      tl.to(locationRef.value, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.2);
    }

    // The words replay every time the hero returns to the viewport (the
    // same restart/reset pattern as the About brand mark), so the entrance
    // is easy to catch — reload the page, or scroll down and back up.
    const wordsTimeline = gsap.timeline({
      defaults: { ease: "expo.out" },
      scrollTrigger: {
        trigger: sectionElement,
        start: "top 85%",
        toggleActions: "restart reset restart reset",
      },
    });

    // Headline words rise one by one through their masks
    wordsTimeline.fromTo(
      headlineWords,
      {
        yPercent: 110,
        autoAlpha: 0,
      },
      {
        yPercent: 0,
        autoAlpha: 1,
        duration: 1.1,
        stagger: 0.09,
      },
      0,
    );
    // The subtitle is optional, so there may be no lead words
    if (!leadWords.length) return;
    // Lead words drift up in a quiet ripple
    wordsTimeline.fromTo(
      leadWords,
      {
        autoAlpha: 0,
        y: 14,
      },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.028,
        ease: "power3.out",
      },
      0.65,
    );
  }, sectionElement);

  if (isPreloaderComplete.value) {
    playEntrance();
    return;
  }

  const stopWaiting = watch(isPreloaderComplete, (isComplete) => {
    if (isComplete) {
      stopWaiting();
      playEntrance();
    }
  });
});

function handleSearch(query: BookingSearchQuery) {
  // OPERA PMS availability/rate/reservation integration lands here.
  // Until then, the selection travels to /rooms as URL query params (so a
  // refresh or share reproduces it) and also into shared state, which the
  // later /booking step reads to carry the dates through checkout.
  useState<BookingSearchQuery | null>(
    "booking-search-draft",
    () => null,
  ).value = query;
  navigateTo({ path: "/rooms", query: toBookingRouteQuery(query) });
}
</script>

<style scoped>
/* Phones: covering a tall screen with the wide photograph would crop both
   towers, so it is sized by the building instead (44% of the frame's width,
   centred at 49.5%, its roof 22% down). The roof sits just under the header;
   sky fills above and the photograph melts into night below. */
@media (max-width: 767px) {
  .hero-backdrop {
    background: linear-gradient(180deg, #a8c2f0 0%, #a8c2f0 30%, rgb(var(--color-night)) 46%);
  }

  .hero-photo {
    --hero-photo-width: max(100vw, min(202vw, 110svh));
    position: absolute;
    left: 50%;
    top: calc(var(--header-height) + 0.5rem - var(--hero-photo-width) * 0.1236);
    width: var(--hero-photo-width);
    max-width: none;
    height: auto;
    aspect-ratio: 3346 / 1880;
    transform: translateX(-49.5%);
    -webkit-mask-image: linear-gradient(180deg, transparent, #000 8%, #000 72%, transparent);
    mask-image: linear-gradient(180deg, transparent, #000 8%, #000 72%, transparent);
  }
}

/* Scroll cue: a champagne pulse travelling down a hairline track. The parent
   is hidden with motion-safe:lg:flex, so reduced-motion users never see it
   animate (and never see it at all). transform-only, no layout shift. */
@keyframes scroll-cue {
  0% {
    transform: translateY(-101%);
  }

  55%,
  100% {
    transform: translateY(101%);
  }
}

.scroll-cue {
  animation: scroll-cue 2.2s cubic-bezier(0.65, 0, 0.35, 1) infinite;
}
</style>
