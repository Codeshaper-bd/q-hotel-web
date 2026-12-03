<template>
  <!--
    Thin status strip directly under the fixed header: the dates/price this
    checkout is for, plus a real countdown so "held" reads as literally true
    rather than decorative copy.
  -->
  <div class="bg-white pb-5 pt-[calc(var(--header-height)+1.5rem)]">
    <BaseContainer size="xl">
      <div class="flex flex-wrap items-center justify-between gap-x-10 gap-y-3">
        <div class="flex flex-wrap items-center gap-x-10 gap-y-3">
          <div>
            <p class="text-xs font-medium uppercase tracking-[0.08em] text-ink/50">Stay Dates</p>
            <p class="mt-1 text-base text-ink">{{ dateRangeLabel }}</p>
          </div>
          <div class="hidden h-9 w-px bg-line sm:block" aria-hidden="true" />
          <div>
            <p class="text-xs font-medium uppercase tracking-[0.08em] text-ink/50">Total Stay</p>
            <p class="mt-1 text-base text-ink">{{ nightsLabel }}</p>
          </div>
        </div>

        <div class="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-end sm:gap-6">
          <p v-if="isHeld" class="flex items-center gap-2 text-sm font-medium text-copper">
            <svg class="h-[18px] w-[18px] shrink-0" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
              <circle cx="9" cy="9" r="7" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5.5V9l2.5 1.5" />
            </svg>
            We're holding your rooms: {{ countdownLabel }}
          </p>
          <button
            type="button"
            class="ml-auto inline-flex min-h-11 shrink-0 items-center gap-2 bg-[#0F0F10] px-5 text-sm font-medium uppercase tracking-[0.06em] text-white transition-colors duration-fast hover:bg-[#0F0F10]/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
            @click="emit('back')"
          >
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
            Back
          </button>
        </div>
      </div>
    </BaseContainer>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  checkIn: string
  checkOut: string
  nights: number
  /** Seconds left on the hold, counted down by the page from the server's figure */
  secondsLeft: number
  /** False until the rooms are held */
  isHeld: boolean
}>()

const emit = defineEmits<{ back: [] }>()

const dateRangeLabel = computed(() => {
  const year = isoToDate(props.checkOut).getFullYear()
  return `${formatBookingDay(props.checkIn)} – ${formatBookingDay(props.checkOut)}, ${year}`
})

const nightsLabel = computed(() => `${props.nights} ${props.nights === 1 ? 'Night' : 'Nights'}`)

const countdownLabel = computed(() => {
  const minutes = Math.floor(props.secondsLeft / 60)
  const seconds = props.secondsLeft % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
})
</script>
