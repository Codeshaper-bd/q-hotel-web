<template>
  <!--
    Room details popup: a native <dialog> (same technique as BaseLightbox) so
    showModal() gives a real focus trap, an inert background, and Esc-to-close
    for free. A photo slider runs on top (arrows, dots, and a crossfade
    between slides), followed by a grid of amenity categories grouped the way
    the Figma "Room Details Pop-up" groups them. Without a room it shows
    placeholder content.
  -->
  <dialog
    ref="dialogRef"
    :class="['room-details-dialog', { 'is-closing': isClosing }]"
    :aria-labelledby="titleId"
    @cancel.prevent="close"
    @close="handleClose"
    @click="handleBackdropClick"
    data-lenis-prevent
  >
    <div class="room-details-panel bg-white">
      <div
        class="flex items-center justify-between gap-6 px-6 pt-6 sm:px-8 sm:pt-8"
      >
        <p :id="titleId" class="text-2xl leading-9 text-ink">
          {{ details?.name ?? "2 Double Beds, Guest Room" }}
        </p>
        <button
          ref="closeButtonRef"
          type="button"
          class="flex h-8 w-8 shrink-0 items-center justify-center bg-sand/70 text-ink transition-colors duration-fast hover:bg-sand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
          aria-label="Close room details"
          @click="close"
        >
          <svg
            class="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.25"
            aria-hidden="true"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M6 6l12 12M18 6L6 18"
            />
          </svg>
        </button>
      </div>

      <div
        class="relative mt-6 aspect-[12/5] w-full overflow-hidden bg-line/40 sm:mx-8 sm:w-[calc(100%-4rem)]"
      >
        <Transition name="room-details-image">
          <BaseImage
            :key="selectedSlide.src"
            :src="selectedSlide.src"
            :alt="selectedSlide.alt"
            :width="1200"
            :height="500"
            sizes="xs:100vw sm:100vw lg:1200px"
            class="absolute inset-0 h-full w-full object-cover"
          />
        </Transition>

        <template v-if="slides.length > 1">
          <button
            type="button"
            class="absolute left-3 top-1/2 flex h-[42px] w-[42px] rounded-full -translate-y-1/2 items-center justify-center bg-white/95 text-ink transition-colors duration-fast hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
            aria-label="Previous photo"
            @click="step(-1)"
          >
            <svg
              class="h-[18px] w-[18px]"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              stroke-width="1.4"
              aria-hidden="true"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M10 3L5 8l5 5"
              />
            </svg>
          </button>
          <button
            type="button"
            class="absolute right-3 top-1/2 flex h-[42px] w-[42px] rounded-full -translate-y-1/2 items-center justify-center bg-white/95 text-ink transition-colors duration-fast hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
            aria-label="Next photo"
            @click="step(1)"
          >
            <svg
              class="h-[18px] w-[18px]"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              stroke-width="1.4"
              aria-hidden="true"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M6 3l5 5-5 5"
              />
            </svg>
          </button>

          <div class="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            <div class="bg-black/70 flex items-center gap-2 rounded-full px-3 py-1.5">
              <button
                v-for="(slide, slideIndex) in slides"
                :key="slide.src"
                type="button"
                :class="[
                  'h-2.5 rounded-full transition-[width,background-color] duration-fast',
                  slideIndex === selectedSlideIndex
                    ? 'w-2.5 bg-white'
                    : 'w-2.5 bg-white/70 hover:bg-white',
                ]"
                :aria-label="`Show photo ${slideIndex + 1}`"
                :aria-pressed="slideIndex === selectedSlideIndex"
                @click="selectedSlideIndex = slideIndex"
              />
            </div>
          </div>
        </template>
      </div>

      <div class="px-6 py-8 sm:px-8">
        <div
          v-for="(row, rowIndex) in amenityRows"
          :key="rowIndex"
          :class="rowIndex > 0 ? 'mt-8 border-t border-line pt-8' : ''"
        >
          <div
            :class="
              row.length === 1 && !details
                ? 'grid grid-cols-1'
                : 'grid grid-cols-1 gap-8 sm:grid-cols-3'
            "
          >
            <div v-for="category in row" :key="category.title">
              <p class="flex items-center gap-2 text-base text-ink">
                <img
                  v-if="typeof category.icon === 'string'"
                  :src="category.icon"
                  alt=""
                  width="16"
                  height="16"
                  loading="lazy"
                  class="h-4 w-4 shrink-0 object-contain"
                >
                <svg
                  v-else-if="category.icon"
                  class="h-4 w-4 shrink-0 text-ink"
                  :viewBox.attr="category.icon.viewBox"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path
                    v-for="(iconPath, pathIndex) in category.icon.paths"
                    :key="pathIndex"
                    :d="iconPath"
                  />
                </svg>
                <!-- Avenir sits high in its line box; the top padding
                     optically centres the title against its icon -->
                <span class="pt-[6px]">{{ category.title }}</span>
              </p>
              <ul class="mt-3 space-y-3 text-sm leading-5 text-[#505155]">
                <li v-for="line in category.lines" :key="line">{{ line }}</li>
              </ul>
            </div>
          </div>

          <div
            v-if="getRowNote(row)"
            class="mt-8 flex items-start gap-3 bg-[#F9F0DB] py-6 px-4"
          >
            <svg
              class="h-6 w-6 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <rect width="24" height="24" rx="12" fill="#23272E" />
              <path
                d="M14.9167 12H6.75008C6.59537 12 6.447 12.0615 6.3376 12.1709C6.22821 12.2803 6.16675 12.4286 6.16675 12.5833V13.75C6.16675 13.9047 6.22821 14.0531 6.3376 14.1625C6.447 14.2719 6.59537 14.3333 6.75008 14.3333H14.9167"
                stroke="white"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M15.4999 9.66667C15.4999 8.20833 14.3333 8.20833 14.3333 6.75"
                stroke="white"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M17.25 14.3333C17.4047 14.3333 17.5531 14.2719 17.6625 14.1625C17.7719 14.0531 17.8333 13.9047 17.8333 13.75V12.5833C17.8333 12.4286 17.7719 12.2803 17.6625 12.1709C17.5531 12.0615 17.4047 12 17.25 12"
                stroke="white"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M17.8334 9.66667C17.8334 8.20833 16.6667 8.20833 16.6667 6.75"
                stroke="white"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M9.08325 12V14.3333"
                stroke="white"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <p class="pt-[5px] text-lg leading-5 text-[#0F0F10]">
              {{ getRowNote(row) }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import type Lenis from "lenis";
import type { Room, RoomImage, RoomTypeResponse } from "#shared/types/room";

const props = defineProps<{
  /** Controls the popup (v-model:open) */
  open: boolean;
  room?: Room;
}>();

const emit = defineEmits<{
  "update:open": [value: boolean];
}>();

const dialogRef = ref<HTMLDialogElement | null>(null);
const closeButtonRef = ref<HTMLButtonElement | null>(null);
const titleId = useId();
/** True while the exit animation runs, before the native dialog closes */
const isClosing = ref(false);

/** Shown when no room is given */
const PLACEHOLDER_SLIDES: RoomImage[] = [
  {
    src: "/images/rooms/room-slider-1.png",
    alt: "Guest room interior with king bed and lounge chair",
  },
  {
    src: "/images/rooms/standard-double-1.jpg",
    alt: "Standard Double Room with a plush double bed and walnut headboard",
  },
  {
    src: "/images/rooms/deluxe-1.jpg",
    alt: "Deluxe Double Room with a king bed and cove-lit headboard",
  },
];
/** The given room, refreshed from the API each time the popup opens */
const details = useLatestDetails(
  () => props.room,
  () => props.open,
  async (room) => {
    const response = await $fetch<RoomTypeResponse>(
      `/api/room-types/${encodeURIComponent(room.id)}`,
    );
    return response.room;
  },
);

const slides = computed(() => details.value?.images ?? PLACEHOLDER_SLIDES);
const selectedSlideIndex = ref(0);
const selectedSlide = computed(
  () => slides.value[selectedSlideIndex.value] ?? slides.value[0]!,
);

function step(direction: number) {
  const total = slides.value.length;
  if (total === 0) {
    return;
  }
  selectedSlideIndex.value =
    (selectedSlideIndex.value + direction + total) % total;
}

function close() {
  emit("update:open", false);
}

function handleBackdropClick(event: MouseEvent) {
  const dialog = dialogRef.value;
  // The dialog is also the scroll container, so ignore hits on its scrollbar
  if (dialog && event.target === dialog && event.clientX < dialog.clientWidth) {
    close();
  }
}

/** Plays the exit animation, then closes. With no animation running (reduced
 *  motion) it closes at once */
async function closeSmoothly(dialog: HTMLDialogElement) {
  isClosing.value = true;
  await nextTick();
  await Promise.allSettled(
    dialog.getAnimations({ subtree: true }).map((animation) => animation.finished),
  );

  // Reopened while the exit was still playing: leave it open
  if (props.open) {
    return;
  }

  dialog.close();
}

/** Runs however the dialog closed, including a browser-forced Esc close */
function handleClose() {
  isClosing.value = false;
  setPageFrozen(false);
  if (props.open) {
    emit("update:open", false);
  }
}

const nuxtApp = useNuxtApp();
const lenis = nuxtApp.$lenis as Lenis | undefined;

/** Freeze the page behind the overlay, same as BaseLightbox */
function setPageFrozen(frozen: boolean) {
  if (frozen) {
    lenis?.stop();
    document.documentElement.classList.add("overflow-hidden");
    return;
  }

  lenis?.start();
  document.documentElement.classList.remove("overflow-hidden");
}

watch(
  () => props.open,
  async (isOpen) => {
    const dialog = dialogRef.value;
    if (!dialog) {
      return;
    }

    if (!isOpen) {
      if (dialog.open) {
        await closeSmoothly(dialog);
      }
      return;
    }

    isClosing.value = false;

    selectedSlideIndex.value = 0;
    if (!dialog.open) {
      dialog.showModal();
      setPageFrozen(true);
    }

    await nextTick();
    dialog.scrollTop = 0;
    closeButtonRef.value?.focus();
  },
);

onBeforeUnmount(() => {
  setPageFrozen(false);
});

/** Each icon is drawn off-centre in its own coordinates, so its viewBox is a
 *  20-unit square centred on the artwork */
function defineIcon(centerX: number, centerY: number, paths: string[]) {
  return { viewBox: `${centerX - 10} ${centerY - 10} 20 20`, paths };
}

/** Icon line-paths, shared across every category */
const ICONS = {
  overview: defineIcon(8, 7.75, [
    "M2 7.5L8 2l6 5.5M3.5 6.5V13a.5.5 0 00.5.5h3v-4h2v4h3a.5.5 0 00.5-.5V6.5",
  ]),
  bell: defineIcon(8, 8, [
    "M8 2a3 3 0 00-3 3v1.9c0 .6-.22 1.16-.62 1.6L3 10.5h10L11.62 8.5A2.4 2.4 0 0111 6.9V5a3 3 0 00-3-3z",
    "M6.5 12.5a1.5 1.5 0 003 0",
  ]),
  bed: defineIcon(8.15, 8.05, [
    "M1.667 13.332V7.999c0-.353.14-.692.39-.942.25-.25.59-.39.943-.39h10.666c.354 0 .693.14.943.39.25.25.39.589.39.942v5.333",
    "M2.667 6.666V4.332c0-.353.14-.693.39-.943.25-.25.59-.39.943-.39h8c.354 0 .693.14.943.39.25.25.39.59.39.943v2.334",
    "M8 2.666v4",
    "M1.334 12h13.333",
  ]),
  bath: defineIcon(8, 8.25, [
    "M2 9.5h12v1.5a2.5 2.5 0 01-2.5 2.5h-7A2.5 2.5 0 012 11V9.5z",
    "M3 9.5V4.7c0-.9.6-1.7 1.5-1.7.5 0 1 .3 1.2.8",
    "M4.5 5.5h.01",
  ]),
  sofa: defineIcon(8, 9.25, [
    "M3 8.5V6a1.5 1.5 0 013 0v2M10 8.5V6a1.5 1.5 0 013 0v2",
    "M2.5 8.5h11v3.5a1 1 0 01-1 1H3.5a1 1 0 01-1-1V8.5z",
    "M3.5 13v1M12.5 13v1",
  ]),
  dinner: defineIcon(9.25, 8.5, [
    "M6 3v4.5M8.5 3v4.5M6 7.5a1.2 1.2 0 002.5 0M7.25 8.7V14",
    "M12.5 3c-1.4 1.9-1.4 4.6 0 6.5V14",
  ]),
  wifi: defineIcon(8, 9.5, [
    "M3.2 7a8 8 0 019.6 0",
    "M5.4 9.4a5 5 0 015.2 0",
    "M7.6 11.7a2 2 0 012.8 0",
    "M8 13.6h.01",
  ]),
  multimedia: defineIcon(8, 8.5, ["M2 3.5h12v7.5H2z", "M5.5 13.5h5M8 11v2.5", "M2 5.5h12"]),
  wheelchair: defineIcon(7, 6.95, [
    "M8 3a1.3 1.3 0 100-2.6A1.3 1.3 0 008 3z",
    "M8 5v3.5l3 3",
    "M8 8.5H5",
    "M5.5 8.5A2.5 2.5 0 108 11",
  ]),
  hotel: defineIcon(8, 8.25, [
    "M3 14V5l5-2.5L13 5v9",
    "M6 14V9h4v5",
    "M6 6h.01M10 6h.01M6 8h.01M10 8h.01",
  ]),
  car: defineIcon(12, 12, ["M4.5 4.5h15v15h-15z", "M10 16.5V8h2.75a2.25 2.25 0 010 4.5H10"]),
  service: defineIcon(8, 7, [
    "M2 10.5h12",
    "M4 10.5V7a1 1 0 011-1h6a1 1 0 011 1v3.5",
    "M7 6V4.5a1 1 0 012 0V6",
  ]),
};

interface AmenityCategory {
  title: string;
  /** An uploaded icon's URL, a built-in drawing, or nothing */
  icon: ReturnType<typeof defineIcon> | string | null;
  lines: string[];
  note?: string;
}

/** Static placeholder copy, grouped to match the Figma "Room Details Pop-up" */
function getRowNote(row: AmenityCategory[]): string | undefined {
  return row.find((category) => category.note)?.note;
}

const PLACEHOLDER_ROWS: AmenityCategory[][] = [
  [
    {
      title: "Room Overview",
      icon: ICONS.overview,
      lines: ["Deluxe Twin Room"],
    },
    {
      title: "Special Benefits",
      icon: ICONS.bell,
      lines: ["High-speed Wi-Fi"],
    },
    {
      title: "Beds and Bedding",
      icon: ICONS.bed,
      lines: [
        "Maximum occupancy: 2",
        "Rollaway beds not permitted",
        "Cribs permitted: 1",
        "Duvet",
      ],
    },
  ],
  [
    {
      title: "Room Features",
      icon: ICONS.overview,
      lines: [
        "32sqm/344sqft",
        "Air-conditioned",
        "Individual climate control",
        "This room is non-smoking",
        "Connecting rooms are available (for some rooms)",
        "Windows, floor-to-ceiling",
        "Hooks",
        "USB outlets",
      ],
      note: "Smoking rooms available upon advance request, subject to availability.",
    },
    {
      title: "Bath and Bathroom Features",
      icon: ICONS.bath,
      lines: [
        "Separate bathtub and shower",
        "Lighted makeup mirror",
        "Hair dryer",
        "Robe",
        "Slippers",
      ],
    },
    {
      title: "Furniture and Furnishings",
      icon: ICONS.sofa,
      lines: [
        "Alarm clock",
        "Safe, in room, for a fee",
        "Desk, writing/work, electrical outlet",
        "Iron and ironing board",
        "Trouser press",
      ],
    },
  ],
  [
    {
      title: "Food & Beverages",
      icon: ICONS.dinner,
      lines: [
        "Room Service, 24-hour",
        "Bottled water, complimentary",
        "Coffee/tea maker",
        "Instant hot water",
        "Minibar, for a fee",
      ],
    },
    {
      title: "Internet and Phones",
      icon: ICONS.wifi,
      lines: [
        "Phones: 2",
        "Cordless phone, and Speaker phone",
        "Wireless internet, complimentary",
        "Wi-Fi is always free for Q Hotel members",
      ],
    },
    {
      title: "Entertainment",
      icon: ICONS.multimedia,
      lines: [
        "Plug-in, high-tech room",
        "Cable/satellite",
        "International cable/satellite",
        "CNN, ESPN, and HBO",
      ],
    },
  ],
  [
    {
      title: "Accessible Room Features",
      icon: ICONS.wheelchair,
      lines: [
        "This room type does not offer mobility accessible rooms with tubs",
        "This room type does not offer accessible rooms with roll-in showers",
        "This room type does not offer hearing accessible rooms",
      ],
    },
  ],
  [
    {
      title: "Hotel Highlights",
      icon: ICONS.hotel,
      lines: ["This hotel has a smoke-free policy", "Hotel was built in 2014"],
    },
    {
      title: "Parking & Transportation",
      icon: ICONS.car,
      lines: [
        "Registered hotel guests can park their cars during their stay at the designated parking areas through registration.",
        "Complimentary on-site parking",
      ],
    },
    {
      title: "Hotel Services & Amenities",
      icon: ICONS.service,
      lines: [
        "Fitness center on-site",
        "Housekeeping service daily",
        "Full business center, onsite",
      ],
    },
  ],
];

const CATEGORIES_PER_ROW = 3;

const amenityRows = computed<AmenityCategory[][]>(() => {
  const room = details.value;
  if (!room) return PLACEHOLDER_ROWS;

  const overview: AmenityCategory[] = room.overview
    ? [{ title: "Room Overview", icon: ICONS.overview, lines: [room.overview] }]
    : [];
  const categories = overview.concat(
    room.featureGroups.map(({ title, icon, items }) => ({ title, icon, lines: items })),
  );

  return Array.from(
    { length: Math.ceil(categories.length / CATEGORIES_PER_ROW) },
    (_, rowIndex) =>
      categories.slice(rowIndex * CATEGORIES_PER_ROW, (rowIndex + 1) * CATEGORIES_PER_ROW),
  );
});
</script>

<style scoped>
/* Full-viewport scroll container: its scrollbar sits at the window edge,
   where the page's own scrollbar was, and the panel grows to its content */
.room-details-dialog {
  background: transparent;
  border: 0;
  height: 100dvh;
  max-height: 100dvh;
  max-width: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0;
  width: 100%;
}

.room-details-dialog::backdrop {
  backdrop-filter: blur(6px);
  background: rgb(var(--color-night) / 0.75);
}

.room-details-panel {
  margin: 4dvh auto;
  width: min(75rem, 94%);
}

@media (prefers-reduced-motion: no-preference) {
  .room-details-dialog[open]::backdrop {
    animation: room-details-fade-in 350ms ease-out both;
  }

  .room-details-dialog[open] .room-details-panel {
    animation: room-details-panel-in 450ms var(--ease-premium) both;
  }

  .room-details-dialog.is-closing::backdrop {
    animation: room-details-fade-out 300ms ease-in both;
  }

  .room-details-dialog.is-closing .room-details-panel {
    animation: room-details-panel-out 300ms ease-in both;
  }
}

@keyframes room-details-fade-in {
  from {
    opacity: 0;
  }
}

@keyframes room-details-fade-out {
  to {
    opacity: 0;
  }
}

@keyframes room-details-panel-in {
  from {
    opacity: 0;
    transform: translateY(2rem) scale(0.98);
  }
}

@keyframes room-details-panel-out {
  to {
    opacity: 0;
    transform: translateY(1.5rem) scale(0.98);
  }
}

.room-details-image-enter-active,
.room-details-image-leave-active {
  transition: opacity var(--duration-normal) var(--ease-premium);
}

.room-details-image-enter-from,
.room-details-image-leave-to {
  opacity: 0;
}
</style>
