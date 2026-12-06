<template>
  <!--
    Rooms and Suites showcase: scroll-pinned stacked room panels on desktop,
    with a tab-filtered single card for mobile and reduced motion.
  -->
  <BaseSection
    id="rooms"
    labelled-by="rooms-title"
    tone="paper"
    :spacing="spacing"
    container-size="xl"
    class="!pb-0 max-md:!pt-10 desktop:!pt-[110px]"
  >
    <div ref="sectionRef" class="rooms-pin-wrap">
      <BaseTitle id="rooms-title" title-class="mb-3 shrink-0 motion-safe:lg:mb-1">
        Rooms and Suites
      </BaseTitle>
      <FadeReveal v-if="showTabs" class="shrink-0">
        <div
          role="tablist"
          aria-label="Room types"
          class="mb-7 flex flex-wrap justify-center gap-2.5 max-[426px]:mb-5 max-[426px]:gap-1.5 max-[360px]:gap-1 motion-safe:lg:mb-0"
          @keydown="handleTablistKeydown"
        >
          <button
            v-for="room in rooms"
            :id="`room-tab-${room.id}`"
            :key="room.id"
            type="button"
            role="tab"
            :aria-selected="activeRoomId === room.id"
            :aria-controls="`room-panel-${room.id}`"
            :tabindex="activeRoomId === room.id ? 0 : -1"
            :class="[
              'border border-[#DFA558] px-5 py-2 text-xs font-medium uppercase transition-colors duration-fast max-[426px]:px-2 max-[426px]:py-1.5 max-[426px]:text-[10px] max-[360px]:px-1.5 max-[360px]:text-[9px]',
              activeRoomId === room.id
                ? 'border-[#DFA558] bg-[#F9F0DB] text-[#DFA558]'
                : 'border-[#DFA558] text-[#0F0F10] hover:border-[#DFA558] hover:text-[#DFA558]',
            ]"
            @click="handleTabClick(room.id)"
          >
            {{ room.tabLabel }}
          </button>
        </div>
      </FadeReveal>

      <div ref="stackRef" class="rooms-stack">
        <div ref="trackRef" class="rooms-track">
          <article
            v-for="(room, roomIndex) in rooms"
            :id="`room-panel-${room.id}`"
            :key="room.id"
            :data-room-card="roomIndex"
            :data-active="activeRoomId === room.id"
            :role="showTabs ? 'tabpanel' : undefined"
            :aria-labelledby="showTabs ? `room-tab-${room.id}` : undefined"
            :aria-label="showTabs ? undefined : room.name"
            :aria-hidden="activeRoomId === room.id ? undefined : 'true'"
            :tabindex="activeRoomId === room.id ? 0 : -1"
            class="room-showcase-card relative overflow-hidden bg-ink"
            @mouseenter="pauseImageSlider"
            @mouseleave="startImageSlider"
            @focusin="pauseImageSlider"
            @focusout="handleRoomFocusOut"
          >
            <!-- Full-bleed photography with quiet dot navigation -->
            <div
              data-room-media
              class="relative aspect-[16/10] overflow-hidden bg-line/40 motion-safe:lg:absolute motion-safe:lg:inset-0 motion-safe:lg:aspect-auto"
            >
              <div data-room-image-layer class="absolute inset-0">
                <Transition name="room-image">
                  <BaseImage
                    :key="selectedImage(room).src"
                    :src="selectedImage(room).src"
                    :alt="selectedImage(room).alt"
                    :width="2400"
                    :height="1500"
                    :quality="95"
                    loading-mode="eager"
                    sizes="xs:100vw sm:100vw md:100vw lg:100vw xl:1920px xxl:1920px"
                    class="absolute inset-0 h-full w-full object-cover"
                  />
                </Transition>
              </div>
              <div
                v-if="room.images.length > 1"
                role="group"
                aria-label="Room photos"
                class="absolute inset-x-0 bottom-2 z-20 flex justify-center lg:bottom-8"
              >
                <!-- Square dots, the active one stretched into a bar. Each
                     button is taller than its mark to give a usable target -->
                <button
                  v-for="(image, imageIndex) in room.images"
                  :key="image.src"
                  type="button"
                  class="group flex h-6 items-center px-1"
                  :aria-label="`Show photo ${imageIndex + 1} of ${room.name}`"
                  :aria-pressed="imageIndex === selectedImageIndex(room.id)"
                  :tabindex="activeRoomId === room.id ? 0 : -1"
                  @click="handleImageSelect(room.id, imageIndex)"
                >
                  <span
                    :class="[
                      'block h-2 transition-colors duration-fast',
                      imageIndex === selectedImageIndex(room.id)
                        ? 'w-9 bg-[#D78C38]'
                        : 'w-2 bg-sand group-hover:bg-white',
                    ]"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            <!-- Details panel: below the photo on mobile, a 440px translucent
                 panel inset 24px from the card's bottom-right on desktop. No
                 inner scroll: the stack height below fits every room. -->
            <div
              class="room-card relative flex flex-col p-7 max-md:p-5 text-white motion-safe:lg:absolute motion-safe:lg:bottom-6 motion-safe:lg:right-6 motion-safe:lg:w-[440px]"
            >
              <div class="flex flex-col">
                <span
                  class="self-start border border-sand px-[13px] pb-[5px] pt-[9px] text-base leading-6"
                >
                  {{ formatMoney(room.nightlyRate, { whole: true }) }} ++ / Night
                </span>

                <h3
                  class="mt-[18px] max-md:mt-3 font-display text-[22px] font-normal leading-[30px] desktop:text-[28px] desktop:leading-[38px]"
                >
                  {{ room.name }}
                </h3>

                <p class="mt-3.5 max-w-[384px] text-sm leading-5 text-white/80 max-md:mt-2">
                  {{ room.description }}
                </p>

                <ul
                  class="mt-[54px] space-y-3 text-base leading-6 max-md:mt-4 max-md:space-y-2"
                >
                  <li v-if="room.areaSqFt" class="flex items-center gap-2">
                    <svg
                      class="size-[18px] shrink-0"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <path
                        d="M13.333 10.001v1.667a1.667 1.667 0 01-1.666 1.666H7.5a.833.833 0 00-.833.834v2.5a1.667 1.667 0 001.666 1.666h8.334a1.667 1.667 0 001.666-1.666V8.335a1.667 1.667 0 00-1.666-1.667"
                      />
                      <path
                        d="M3.334 13.335a1.667 1.667 0 01-1.667-1.667V3.335a1.667 1.667 0 011.667-1.667h8.333a1.667 1.667 0 011.666 1.667v2.5a.833.833 0 01-.833.833H8.334a1.667 1.667 0 00-1.667 1.667v1.666"
                      />
                    </svg>
                    {{ room.areaSqFt.toLocaleString("en-US") }} Sq Ft Room
                  </li>
                  <li class="flex items-center gap-2">
                    <svg
                      class="size-[18px] shrink-0"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <path
                        d="M15.834 17.5v-1.667a3.333 3.333 0 00-3.334-3.333H7.5a3.333 3.333 0 00-3.334 3.333V17.5"
                      />
                      <path
                        d="M10 9.167a3.333 3.333 0 100-6.667 3.333 3.333 0 000 6.667z"
                      />
                    </svg>
                    {{ room.maxOccupancy }}
                    {{ room.maxOccupancy === 1 ? "Person" : "Persons" }}
                  </li>
                  <li v-if="room.bedType" class="flex items-center gap-2">
                    <svg
                      class="size-[18px] shrink-0"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <path
                        d="M1.667 16.665V9.999c0-.442.176-.866.488-1.179.313-.312.737-.488 1.179-.488h13.333c.442 0 .866.176 1.179.488.312.313.488.737.488 1.179v6.666"
                      />
                      <path
                        d="M3.333 8.332v-3.333c0-.442.176-.867.488-1.179.313-.313.737-.488 1.179-.488h10c.442 0 .866.175 1.179.488.312.312.488.737.488 1.179v3.333"
                      />
                      <path d="M10 3.332v5" />
                      <path d="M1.667 15h16.667" />
                    </svg>
                    {{ room.bedType }}
                  </li>
                </ul>

                <!-- Book Now leads to checkout; "More Details" opens the full
                     room-details popup. Same pairing as the rooms listing -->
                <div class="room-card-cta mt-10 flex flex-wrap items-center gap-x-10 gap-y-3 max-md:mt-5">
                  <BaseArrowCta
                    :to="toBookingHref(room.id)"
                    variant="gold"
                    class="!gap-1 [&_.arrow-cta-arrow]:size-3.5 [&_.arrow-cta-icon]:w-11"
                    label-class="!px-4 !text-sm !font-medium !leading-5"
                    :tabindex="activeRoomId === room.id ? 0 : -1"
                  >
                    Book Now
                  </BaseArrowCta>
                  <button
                    type="button"
                    class="flex min-h-11 items-center gap-2 text-sm font-medium uppercase leading-5 text-white transition-colors duration-fast hover:text-champagne focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne"
                    :tabindex="activeRoomId === room.id ? 0 : -1"
                    @click="openDetails(room)"
                  >
                    More Details
                    <svg
                      class="size-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.75"
                      aria-hidden="true"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" d="M4 12h16M14 6l6 6-6 6" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  </BaseSection>

  <!-- Dialog lives outside the pinned stack: a transformed ancestor would
       otherwise become the containing block for the fixed overlay -->
  <RoomDetailsDialog v-model:open="isDetailsOpen" :room="detailsRoom" />
</template>

<script setup lang="ts">
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import type { Room } from "#shared/types/room";

const { rooms, showTabs = true, spacing = 'lg' } = defineProps<{
  rooms: Room[];
  /**
   * Show the room-type tab switcher above the stack. Defaults to true
   * (the home page's behavior). Set false to present just the
   * scroll-pinned showcase without direct-jump tabs, e.g. on the Long
   * Stays page — the pinned scroll still advances through every room.
   */
  showTabs?: boolean;
  /**
   * BaseSection vertical spacing. Pass a smaller step when the showcase
   * is the page's last section so it sits closer to the footer.
   */
  spacing?: 'sm' | 'md' | 'lg';
}>();

/** Space between neighbouring room slides on the pinned desktop track; keep in
 *  sync with `.rooms-track` gap below */
const ROOM_SLIDE_GAP_PX = 16;
/** Scroll distance for one slide change, in viewport heights: long enough that
 *  it takes about two scrolls */
const ROOM_SCROLL_PER_SLIDE = 1.6;
/** Seconds the slides take to catch up with the scroll position */
const ROOM_SCRUB_SECONDS = 2;
/** Seconds a tab click takes to travel to its room */
const ROOM_TAB_SCROLL_SECONDS = 2;

const activeRoomId = ref(rooms[0]?.id ?? "");
const activeImageIndexes = reactive<Record<string, number>>({});
const isDetailsOpen = ref(false);
const detailsRoom = ref<Room>();
const sectionRef = ref<HTMLElement | null>(null);
const stackRef = ref<HTMLElement | null>(null);
const trackRef = ref<HTMLElement | null>(null);

const { gsap, createContext, prefersReducedMotion } = useGsap();
const { addCleanup } = useAnimationCleanup();
const nuxtApp = useNuxtApp();
const ScrollTrigger = nuxtApp.$ScrollTrigger as
  | typeof ScrollTriggerType
  | undefined;
const lenis = nuxtApp.$lenis as Lenis | undefined;

let roomStackTrigger: ScrollTriggerType | undefined;
let imageSliderInterval: ReturnType<typeof setInterval> | undefined;

function selectedImageIndex(roomId: string) {
  return activeImageIndexes[roomId] ?? 0;
}

function selectedImage(room: Room) {
  return (
    room.images[selectedImageIndex(room.id)] ??
    (room.images[0] as Room["images"][number])
  );
}

function openDetails(room: Room) {
  detailsRoom.value = room;
  isDetailsOpen.value = true;
}

function selectRoom(roomId: string) {
  activeRoomId.value = roomId;
  activeImageIndexes[roomId] = selectedImageIndex(roomId);
}

function handleImageSelect(roomId: string, imageIndex: number) {
  activeRoomId.value = roomId;
  activeImageIndexes[roomId] = imageIndex;
}

function pauseImageSlider() {
  if (imageSliderInterval) {
    clearInterval(imageSliderInterval);
    imageSliderInterval = undefined;
  }
}

function showNextRoomImage() {
  const activeRoom = rooms.find((room) => room.id === activeRoomId.value);
  if (!activeRoom || activeRoom.images.length < 2) {
    return;
  }

  activeImageIndexes[activeRoom.id] =
    (selectedImageIndex(activeRoom.id) + 1) % activeRoom.images.length;
}

function startImageSlider() {
  pauseImageSlider();
  if (prefersReducedMotion.value) {
    return;
  }

  imageSliderInterval = setInterval(showNextRoomImage, 5000);
}

function handleRoomFocusOut(event: FocusEvent) {
  const nextTarget = event.relatedTarget;
  const roomCardElement = event.currentTarget;
  if (
    !(roomCardElement instanceof HTMLElement) ||
    !(nextTarget instanceof Node) ||
    !roomCardElement.contains(nextTarget)
  ) {
    startImageSlider();
  }
}

function scrollToRoom(roomId: string) {
  // Without the pinned track (phones, tablets, reduced motion) the tab filters
  // the list instead: only the active room's card shows, so there is nowhere
  // to scroll to
  if (!roomStackTrigger || prefersReducedMotion.value) {
    return;
  }

  const roomIndex = rooms.findIndex((room) => room.id === roomId);
  if (roomIndex < 0) {
    return;
  }

  const progress = rooms.length > 1 ? roomIndex / (rooms.length - 1) : 0;
  // The last room sits on the pin's end: stop a pixel short so it stays pinned
  const targetY = Math.min(
    roomStackTrigger.start +
      (roomStackTrigger.end - roomStackTrigger.start) * progress,
    roomStackTrigger.end - 1,
  );

  // Lenis owns smooth scrolling: a native scrollTo would be overridden by any
  // wheel momentum still in flight and leave the page somewhere else
  if (lenis) {
    lenis.scrollTo(targetY, { duration: ROOM_TAB_SCROLL_SECONDS });
    return;
  }

  window.scrollTo({
    top: targetY,
    behavior: "smooth",
  });
}

function handleTabClick(roomId: string) {
  selectRoom(roomId);
  scrollToRoom(roomId);
}

/** Roving-focus keyboard support for the tablist (Left/Right/Home/End) */
function handleTablistKeydown(event: KeyboardEvent) {
  const handledKeys = ["ArrowLeft", "ArrowRight", "Home", "End"];
  if (!handledKeys.includes(event.key)) {
    return;
  }
  event.preventDefault();

  const currentIndex = rooms.findIndex(
    (room) => room.id === activeRoomId.value,
  );
  let nextIndex = currentIndex;
  if (event.key === "ArrowLeft") {
    nextIndex = (currentIndex - 1 + rooms.length) % rooms.length;
  } else if (event.key === "ArrowRight") {
    nextIndex = (currentIndex + 1) % rooms.length;
  } else if (event.key === "Home") {
    nextIndex = 0;
  } else {
    nextIndex = rooms.length - 1;
  }

  const nextRoom = rooms[nextIndex];
  if (nextRoom) {
    selectRoom(nextRoom.id);
    scrollToRoom(nextRoom.id);
    nextTick(() => {
      document.getElementById(`room-tab-${nextRoom.id}`)?.focus();
    });
  }
}

onMounted(startImageSlider);
onBeforeUnmount(pauseImageSlider);

// First appearance: the slider eases up into place once the title's word
// reveal is under way, instead of sitting there static while the heading
// animates. It animates the stack (a child of the pinned wrapper, never the
// pinned element or the scrubbed track), so the pin and slide are untouched.
// Created after the pin's own setup so ScrollTrigger measures in pin order.
let isRevealDisposed = false;
let cancelRevealWatch: (() => void) | undefined;
onBeforeUnmount(() => {
  isRevealDisposed = true;
  cancelRevealWatch?.();
});

onMounted(async () => {
  await nextTick();

  const stackElement = stackRef.value;
  if (!stackElement || !gsap || !ScrollTrigger || prefersReducedMotion.value) {
    return;
  }

  createContext(() => {
    const reveal = gsap.fromTo(
      stackElement,
      { autoAlpha: 0, y: 56, scale: 0.985 },
      {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: 1.3,
        ease: "power3.out",
        paused: true,
        // Leave no inline transform behind on the pinned layout
        onComplete: () => {
          gsap.set(stackElement, { clearProps: "transform,opacity,visibility" });
        },
      },
    );

    // Scroll-position based, so a fast scroll past the slider still shows it
    cancelRevealWatch = whenReached(
      stackElement,
      (isPastViewport) => {
        if (isPastViewport) {
          reveal.progress(1);
          return;
        }

        void whenSectionTitleRevealed(stackElement).then(() => {
          if (!isRevealDisposed) {
            reveal.play();
          }
        });
      },
      0.12,
    );
  }, sectionRef.value ?? undefined);
});

onMounted(async () => {
  await nextTick();

  const sectionElement = sectionRef.value;
  const stackElement = stackRef.value;

  if (!sectionElement || !stackElement || !gsap || !ScrollTrigger) {
    return;
  }

  const mediaMatcher = gsap.matchMedia();

  mediaMatcher.add("(min-width: 1024px)", () => {
    // Reduced motion keeps the stacked flow
    if (prefersReducedMotion.value) {
      return;
    }

    const context = createContext(() => {
      const trackElement = trackRef.value;
      const cards = gsap.utils.toArray<HTMLElement>(
        "[data-room-card]",
        stackElement,
      );

      if (!trackElement || cards.length < 2) {
        return;
      }

      const slideCount = cards.length - 1;

      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          // Pin the heading, tabs and card stack together: they hold just
          // under the fixed header while the cards slide through. The header height is read from the wrapper's
          // resolved scroll-margin, so it follows --header-height on refresh.
          trigger: sectionElement,
          start: () =>
            `top ${getComputedStyle(sectionElement).scrollMarginTop}`,
          end: () =>
            `+=${slideCount * window.innerHeight * ROOM_SCROLL_PER_SLIDE}`,
          pin: true,
          scrub: ROOM_SCRUB_SECONDS,
          // Always settle on a full card so a slide never rests half-cut,
          // with a slow, symmetric ease so the settle glides instead of
          // snapping. The nearest card wins (not the scroll direction or its
          // speed), so a single short scroll only peeks at the next slide; the
          // delay leaves time for a second scroll to carry it over
          snap: {
            snapTo: 1 / slideCount,
            directional: false,
            inertia: false,
            delay: 0.7,
            duration: { min: 1, max: 1.8 },
            ease: "power1.inOut",
          },
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const activeIndex = Math.min(
              rooms.length - 1,
              Math.max(0, Math.round(self.progress * (rooms.length - 1))),
            );
            const activeRoom = rooms[activeIndex];
            if (activeRoom && activeRoomId.value !== activeRoom.id) {
              activeRoomId.value = activeRoom.id;
            }
          },
        },
      });

      roomStackTrigger = timeline.scrollTrigger;

      // Cinematic horizontal slide: one card width plus the 16px gap per snap
      // step (re-measured on refresh, so a resize keeps the slides aligned)
      timeline.to(
        trackElement,
        {
          x: () => -slideCount * (stackElement.clientWidth + ROOM_SLIDE_GAP_PX),
          duration: slideCount,
        },
        0,
      );

      // Subtle counter-drift on each photo while its card crosses the frame,
      // plus a gentle scale settle. The overscale only just covers the edges
      // the drift would expose: any more visibly softens the photograph.
      cards.forEach((card, index) => {
        const mediaElement =
          card.querySelector<HTMLElement>("[data-room-image-layer]");
        if (!mediaElement) {
          return;
        }

        gsap.set(mediaElement, { scale: 1.05 });

        const isFirst = index === 0;
        const isLast = index === cards.length - 1;
        timeline.fromTo(
          mediaElement,
          {
            xPercent: isFirst ? 0 : 1.5,
            scale: 1.05,
          },
          {
            xPercent: isLast ? 0 : -1.5,
            scale: 1.035,
            duration: isFirst || isLast ? 1 : 2,
            ease: "power1.inOut",
          },
          isFirst ? 0 : index - 1,
        );
      });
    }, sectionElement);

    return () => {
      roomStackTrigger = undefined;
      context?.revert();
    };
  });

  addCleanup(() => {
    roomStackTrigger = undefined;
    mediaMatcher.revert();
  });
});
</script>

<style scoped>
.room-card {
  background: rgb(15 15 16 / 0.6);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
}
.rooms-track {
  display: grid;
  /* Every stacked card takes the tallest card's height, so changing slides
     never shifts the layout */
  grid-auto-rows: 1fr;
  gap: 1.5rem;
}

/* Where there is no pinned track, the tabs are a filter: only the selected
   room's card is shown */
@media (max-width: 1023px) {
  .room-showcase-card[data-active="false"] {
    display: none;
  }
}

@media (min-width: 1024px) and (prefers-reduced-motion: reduce) {
  .room-showcase-card[data-active="false"] {
    display: none;
  }
}

/* Phones read the cards as a plain list, so each is only as tall as its own
   content */
@media (max-width: 767px) {
  .rooms-track {
    grid-auto-rows: auto;
    gap: 1rem;
  }
}

/* Carousel image crossfade inside the fixed-aspect frame */
.room-image-enter-active,
.room-image-leave-active {
  transition: opacity var(--duration-normal) var(--ease-premium);
}

.room-image-enter-from,
.room-image-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .room-image-enter-active,
  .room-image-leave-active {
    transition: none;
  }
}

/* The pinned horizontal slider only exists when motion is allowed; reduced
     motion keeps the readable vertical flow at every width */
@media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
  /* Pin group: heading, tabs and card stack together fill the viewport below
     the fixed header. */
  .rooms-pin-wrap {
    display: flex;
    flex-direction: column;
    height: calc(100svh - var(--header-height));
    padding-top: 1rem;
    scroll-margin-top: var(--header-height);
  }

  .rooms-stack {
    /* 40px above and below the photograph. The card fills the space the
       heading and tabs leave, up to the design's
       1620 x 700. The floor keeps it tall enough for the details panel on
       short viewports. */
    flex: 1 1 auto;
    min-height: 30.25rem;
    max-height: 43.75rem;
    width: 100%;
    max-width: 101.25rem;
    margin: 2.5rem auto;
    overflow: hidden;
    position: relative;
  }

  .rooms-track {
    display: flex;
    gap: 16px;
    height: 100%;
    will-change: transform;
  }

  .room-showcase-card {
    flex: 0 0 100%;
    height: 100%;
    width: 100%;
  }
}

/* Short laptop screens: tighten the details panel so the pinned heading, tabs
   and card still fit in one viewport */
@media (min-width: 1024px) and (max-height: 820px) and (prefers-reduced-motion: no-preference) {
  .rooms-stack {
    min-height: 27.5rem;
  }

  .room-card ul,
  .room-card .room-card-cta {
    margin-top: 1.25rem;
  }
}
</style>
