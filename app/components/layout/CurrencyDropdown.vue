<template>
  <div
    ref="root"
    class="relative flex items-stretch"
  >
    <button
      :id="triggerId"
      type="button"
      :aria-expanded="isOpen"
      aria-haspopup="listbox"
      :aria-controls="listId"
      :aria-label="'Select currency, current: ' + selected.label + ' (' + selected.code + ')'"
      :class="[
        // Phone: 28px tall / 12px text; tablet: 36px / 14px (Figma); desktop nav keeps its padded sizing
        'inline-flex h-7 items-center gap-1.5 bg-[#E9C588] px-3 max-[379px]:px-2 text-xs font-medium uppercase leading-[18px] text-[#0F0F10] backdrop-blur-[5px] transition-colors duration-fast md:h-9 md:px-3.5 md:text-sm md:leading-5 lg:h-auto lg:py-2.5 xl:px-4',
      ]"
      @click="toggle"
      @keydown.escape="close"
      @keydown.enter.prevent="toggle"
      @keydown.space.prevent="toggle"
    >
      <span class="h-3 w-[18px] shrink-0 overflow-hidden md:h-3.5 md:w-5" aria-hidden="true">
        <BaseImage
          v-if="selected.flagSrc"
          :src="selected.flagSrc"
          alt=""
          :width="20"
          :height="14"
          sizes="20px"
        />
        <!-- No flag uploaded for this currency -->
        <span v-else class="flex h-full w-full items-center justify-center bg-ink/15 text-ink/50">
          <svg viewBox="0 0 24 24" class="size-2.5" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>
        </span>
      </span>
      <!-- Every code is stacked invisibly so the trigger keeps the widest
           code's width: switching currencies never resizes the button -->
      <span class="grid flex-1 tracking-wide">
        <span
          v-for="currency in currencies"
          :key="`sizer-${currency.code}`"
          class="invisible col-start-1 row-start-1"
          aria-hidden="true"
        >{{ currency.code }}</span>
        <span class="col-start-1 row-start-1">{{ selected.code }}</span>
      </span>
      <svg
        :class="[
          'h-3 w-3 shrink-0 transition-transform duration-fast md:h-4 md:w-4',
          isOpen
            ? 'rotate-180 text-[#A75B27]'
            : hasSolidBackground ? 'text-[#0F0F10]' : 'text-white',
        ]"
        viewBox="0 0 12 12"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M3 4.5l3 3 3-3"
          stroke="currentColor"
          stroke-width="1.25"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <Transition name="nav-panel">
      <div
        v-if="isOpen"
        :id="listId"
        ref="list"
        role="listbox"
        :aria-label="`Currency selection, current: ${selected.label}`"
        :aria-activedescendant="activeId"
        tabindex="-1"
        class="absolute right-0 top-full z-50 mt-2 w-32 outline-none"
      >
        <span
          class="absolute -top-1 right-4 h-2.5 w-2.5 rotate-45 border-l border-t border-line bg-paper"
          aria-hidden="true"
        />
        <ul
          class="relative overflow-hidden rounded-sm border border-line bg-paper p-1.5 shadow-2xl space-y-0.5"
        >
          <li
            v-for="(currency, index) in currencies"
            :id="`${listId}-opt-${currency.code}`"
            :key="currency.code"
            role="option"
            :aria-selected="currency.code === selected.code"
            :aria-label="currency.label + ' (' + currency.code + ')'"
            :class="[
              'flex min-h-10 cursor-pointer items-center gap-3 rounded-[2px] px-3 text-sm font-semibold uppercase leading-5 tracking-wide outline-none transition-colors duration-fast',
              currency.code === selected.code
                ? 'bg-copper/15 text-copper'
                : index === activeIndex
                  ? 'bg-ink/10 text-ink'
                  : 'text-ink/80 hover:bg-ink/5 hover:text-ink',
            ]"
            @click="select(currency)"
            @mousemove="activeIndex = index"
          >
            <span
              class="h-3.5 w-5 shrink-0 overflow-hidden rounded-[1px] ring-1 ring-ink/15"
              aria-hidden="true"
            >
              <BaseImage
                v-if="currency.flagSrc"
                :src="currency.flagSrc"
                alt=""
                :width="20"
                :height="14"
                sizes="20px"
              />
              <!-- No flag uploaded for this currency -->
              <span v-else class="flex h-full w-full items-center justify-center bg-ink/10 text-ink/50">
                <svg viewBox="0 0 24 24" class="size-3" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>
              </span>
            </span>
            <span class="font-semibold tracking-wide">{{ currency.code }}</span>
          </li>
        </ul>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import type { Currency as ApiCurrency } from "#shared/types/currency";

interface Currency {
  code: string
  label: string
  flagSrc: string | null
}

const props = defineProps<{
  hasSolidBackground: boolean
}>()

// The switcher's currencies come from the API (USD first); the choice is
// kept in a cookie and drives every price on the site
const { currencies: apiCurrencies, code, select: selectCode, flagFor } = useCurrency()

const toOption = (currency: ApiCurrency): Currency => ({
  code: currency.code,
  label: currency.name,
  flagSrc: flagFor(currency),
})
const currencies = computed<Currency[]>(() => apiCurrencies.value.map(toOption))
const triggerId = "currency-trigger"
const listId = "currency-list"

const root = ref<HTMLElement | null>(null)
const list = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const activeIndex = ref(0)

const selected = computed<Currency>(
  () => currencies.value.find((currency) => currency.code === code.value)
    ?? { code: code.value, label: code.value, flagSrc: null },
)

const activeId = computed(() =>
  isOpen.value && currencies.value[activeIndex.value]
    ? `${listId}-opt-${currencies.value[activeIndex.value]!.code}`
    : undefined,
)

function open() {
  isOpen.value = true
}

function close() {
  isOpen.value = false
}

function toggle() {
  isOpen.value ? close() : open()
}

function select(currency: Currency) {
  selectCode(currency.code)
  close()
}

function handleDocumentClick(event: MouseEvent) {
  if (root.value && !root.value.contains(event.target as Node)) {
    close()
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (!isOpen.value) return
  if (event.key === "ArrowDown") {
    event.preventDefault()
    activeIndex.value = (activeIndex.value + 1) % currencies.value.length
  } else if (event.key === "ArrowUp") {
    event.preventDefault()
    activeIndex.value = (activeIndex.value - 1 + currencies.value.length) % currencies.value.length
  } else if (event.key === "Home") {
    event.preventDefault()
    activeIndex.value = 0
  } else if (event.key === "End") {
    event.preventDefault()
    activeIndex.value = currencies.value.length - 1
  } else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault()
    if (currencies.value[activeIndex.value]) select(currencies.value[activeIndex.value]!)
  }
}

watch(isOpen, (opened) => {
  if (opened) {
  activeIndex.value = currencies.value.findIndex(
    (c) => c.code === selected.value.code,
  )
  activeIndex.value = activeIndex.value < 0 ? 0 : activeIndex.value!
    nextTick(() => list.value?.focus())
  }
})

onMounted(() => {
  document.addEventListener("click", handleDocumentClick)
  window.addEventListener("keydown", handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener("click", handleDocumentClick)
  window.removeEventListener("keydown", handleKeydown)
})
</script>
