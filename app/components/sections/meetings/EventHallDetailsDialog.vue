<template>
  <BaseModal
    v-model="open"
    :labelled-by="titleId"
    close-label="Close venue details"
    max-width-class="max-w-[960px]"
    is-window-scroll
  >
    <div v-if="details" class="w-full bg-white p-6 sm:p-8">
      <h2 :id="titleId" class="pr-12 font-display text-[28px] leading-9 text-ink">
        {{ details.name }}
      </h2>

      <div class="relative mt-6 aspect-[16/9] overflow-hidden bg-line/40">
        <BaseImage
          :key="selectedImage?.src"
          :src="selectedImage?.src ?? ''"
          :alt="selectedImage?.alt ?? details.name"
          :width="1200"
          :height="675"
          sizes="xs:100vw lg:896px"
          class="absolute inset-0"
        />
        <div
          v-if="details.images.length > 1"
          role="group"
          aria-label="Venue photos"
          class="absolute inset-x-0 bottom-3 flex justify-center"
        >
          <div class="flex items-center gap-2 rounded-full bg-black/70 px-3 py-1.5">
            <button
              v-for="(image, imageIndex) in details.images"
              :key="image.src"
              type="button"
              :class="['size-2.5 rounded-full transition-colors duration-fast', imageIndex === selectedIndex ? 'bg-white' : 'bg-white/50 hover:bg-white']"
              :aria-label="`Show photo ${imageIndex + 1}`"
              :aria-pressed="imageIndex === selectedIndex"
              @click="selectedIndex = imageIndex"
            />
          </div>
        </div>
      </div>

      <dl v-if="facts.length" class="mt-6 flex flex-wrap gap-x-10 gap-y-4 border-b border-line pb-6">
        <div v-for="fact in facts" :key="fact.label">
          <dt class="text-xs uppercase text-[#A75B27]">{{ fact.label }}</dt>
          <dd class="mt-1 text-base text-ink">{{ fact.value }}</dd>
        </div>
      </dl>

      <p v-if="details.description" class="mt-6 whitespace-pre-line text-sm leading-6 text-[#505155]">
        {{ details.description }}
      </p>

      <div v-if="listGroups.length" class="mt-8 grid gap-8 border-t border-line pt-8 sm:grid-cols-2">
        <div v-for="group in listGroups" :key="group.title">
          <h3 class="text-base text-ink">{{ group.title }}</h3>
          <ul class="mt-3 space-y-2 text-sm leading-5 text-[#505155]">
            <li v-for="item in group.items" :key="item">{{ item }}</li>
          </ul>
        </div>
      </div>

      <div v-if="details.setups.length" class="mt-8 border-t border-line pt-8">
        <h3 class="text-base text-ink">Room Set-Up Examples</h3>
        <MeetingSetupSection :setups="details.setups" />
      </div>

      <BaseArrowCta variant="gold" class="mt-6" @click="emit('book', details)">
        Book Space
      </BaseArrowCta>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import type { EventHall, EventHallResponse } from '#shared/types/eventHall'

const props = defineProps<{
  /** v-model:open */
  open: boolean
  hall?: EventHall
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  book: [hall: EventHall]
}>()

const open = computed({
  get: () => props.open,
  set: (value: boolean) => emit('update:open', value)
})
const titleId = useId()

/** The given hall, refreshed from the API each time the popup opens */
const details = useLatestDetails(
  () => props.hall,
  () => props.open,
  async (hall) => {
    const response = await $fetch<EventHallResponse>(`/api/event-halls/${encodeURIComponent(hall.slug)}`)
    return response.hall
  }
)

const selectedIndex = ref(0)
const selectedImage = computed(
  () => details.value?.images[selectedIndex.value] ?? details.value?.images[0]
)
watch(() => [props.open, props.hall?.id], () => {
  selectedIndex.value = 0
})

const facts = computed(() => [
  { label: 'Capacity', value: details.value?.capacity ? `${details.value.capacity} Guests` : null },
  { label: 'Seating Style', value: details.value?.seatingStyle },
  { label: 'Area', value: details.value?.size }
].filter(fact => !!fact.value))

const listGroups = computed(() => {
  const hall = details.value
  if (!hall) return []

  const idealFor = hall.idealFor.length ? [{ title: 'Ideal For', items: hall.idealFor }] : []
  return [...idealFor, ...hall.equipment]
})
</script>
