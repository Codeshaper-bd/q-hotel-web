<template>
  <!-- Full-bleed room photography with the existing details panel inset
       over the right side, matching the gallery-led room card design. -->
  <article
    class="relative flex flex-col overflow-hidden bg-ink sm:h-[820px] sm:items-end sm:justify-center lg:h-[620px]"
    @mouseenter="pauseSlider"
    @mouseleave="startSlider"
    @focusin="pauseSlider"
    @focusout="handleFocusOut"
  >
    <div class="relative aspect-[4/3] w-full overflow-hidden bg-line/40 sm:absolute sm:inset-0 sm:aspect-auto">
      <Transition name="room-image">
        <BaseImage
          :key="selectedImage.src"
          :src="selectedImage.src"
          :alt="selectedImage.alt"
          :width="900"
          :height="675"
          sizes="xs:100vw sm:100vw lg:100vw xl:60vw"
          class="absolute inset-0 h-full w-full object-cover"
        />
      </Transition>

      <div
        v-if="slideImages.length > 1"
        class="absolute top-4 right-4 z-20 flex gap-1 lg:inset-x-0 lg:bottom-4 lg:top-auto lg:right-[42%] lg:justify-center"
      >
        <div
          class="rounded-full bg-black/50 py-1.5 px-2.5 flex items-center gap-1.5"
        >
          <button
            v-for="(image, imageIndex) in slideImages"
            :key="image.src"
            type="button"
            :class="[
              'size-2.5 transition-[width,background-color] duration-fast rounded-full',
              imageIndex === selectedImageIndex
                ? 'bg-copper'
                : 'bg-paper/80 hover:bg-paper',
            ]"
            :aria-label="`Show photo ${imageIndex + 1} of ${room.name}`"
            :aria-pressed="imageIndex === selectedImageIndex"
            @click="selectedImageIndex = imageIndex"
          />
        </div>
      </div>
    </div>

    <!-- Details panel: under the photo on phones, full width over the photo's foot on small screens, a
         404px translucent panel inset 24px from the bottom-right from lg -->
    <div
      class="room-card relative z-10 flex flex-col p-5 text-white sm:absolute sm:inset-x-0 sm:bottom-0 sm:p-8 lg:left-auto lg:right-6 lg:bottom-6 lg:w-[404px]"
    >
        <span
          class="self-start border border-sand px-3.5 pb-[3px] pt-[7px] text-sm leading-5"
        >
          {{ formatMoney(room.nightlyRate, { whole: true }) }}++ / Night
        </span>

        <h3 class="mt-3 font-display text-[22px] font-normal leading-[30px] desktop:text-[28px] desktop:leading-[38px]">
          {{ room.name }}
        </h3>

        <p class="mt-2.5 max-w-[340px] text-base leading-[22px] text-white/80">
          {{ room.description }}
        </p>

        <ul
          class="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-base leading-6 lg:mt-9 lg:block lg:space-y-3.5"
        >
          <li v-if="room.areaSqFt" class="flex items-center gap-1.5">
            <svg
              class="size-4 shrink-0"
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
            {{ room.areaSqFt }} Sq Ft Room
          </li>
          <li class="flex items-center gap-1.5">
            <svg
              class="size-4 shrink-0"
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
          <li v-if="room.bedType" class="flex items-center gap-1.5">
            <svg
              class="size-4 shrink-0"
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

        <div class="mt-6 flex items-center gap-x-4 max-[374px]:justify-between max-[374px]:gap-x-2 sm:gap-x-[52px] lg:mt-9">
          <BaseArrowCta
            :to="bookingHref"
            variant="gold"
            class="!gap-1 [&>span]:!min-h-10 [&_.arrow-cta-arrow]:size-3.5 [&_.arrow-cta-icon]:w-10 max-[374px]:[&_.arrow-cta-icon]:hidden"
            label-class="whitespace-nowrap !px-4 max-[374px]:!px-2.5 !pt-[3px] !text-[13px] !font-medium !leading-5"
          >
            Book Now
          </BaseArrowCta>
          <button
            type="button"
            class="flex shrink-0 items-center gap-2 whitespace-nowrap pt-[3px] text-[13px] font-medium max-[374px]:gap-1 max-[374px]:text-xs sm:text-sm uppercase leading-5 text-white transition-colors duration-fast hover:text-champagne focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne"
            @click="isDetailsOpen = true"
          >
            Room Details
            <svg
            class="mb-[3px] size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            aria-hidden="true"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M4 12h16m0 0l-6-6m6 6l-6 6"
            />
          </svg>
          </button>
      </div>
    </div>

    <RoomDetailsDialog v-model:open="isDetailsOpen" :room="room" />
  </article>
</template>

<script setup lang="ts">
import type { Room } from "#shared/types/room";

const props = defineProps<{
  room: Room;
}>();

const route = useRoute();
const bookingHref = computed(() =>
  toBookingHref(props.room.id, parseBookingRouteQuery(route.query)),
);

const selectedImageIndex = ref(0);
const isDetailsOpen = ref(false);
const { prefersReducedMotion } = useReducedMotion();

const slideImages = computed(() => props.room.images);

const selectedImage = computed(
  () =>
    slideImages.value[selectedImageIndex.value] ??
    (slideImages.value[0] as Room["images"][number]),
);

let sliderInterval: ReturnType<typeof setInterval> | undefined;

function pauseSlider() {
  if (sliderInterval) {
    clearInterval(sliderInterval);
    sliderInterval = undefined;
  }
}

function startSlider() {
  pauseSlider();
  if (prefersReducedMotion.value || slideImages.value.length < 2) return;
  sliderInterval = setInterval(() => {
    selectedImageIndex.value =
      (selectedImageIndex.value + 1) % slideImages.value.length;
  }, 5000);
}

function handleFocusOut(event: FocusEvent) {
  const nextTarget = event.relatedTarget;
  const sliderElement = event.currentTarget;
  if (
    !(sliderElement instanceof HTMLElement) ||
    !(nextTarget instanceof Node) ||
    !sliderElement.contains(nextTarget)
  ) {
    startSlider();
  }
}

watch(() => props.room.id, () => {
  selectedImageIndex.value = 0;
  startSlider();
});

onMounted(startSlider);
onBeforeUnmount(pauseSlider);
</script>

<style scoped>
.room-card {
  background: rgb(15 15 16 / 0.7);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
}

.room-image-enter-active,
.room-image-leave-active {
  transition: opacity var(--duration-normal) var(--ease-premium);
}

.room-image-enter-from,
.room-image-leave-to {
  opacity: 0;
}
</style>
