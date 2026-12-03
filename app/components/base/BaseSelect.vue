<template>
  <!--
    Searchable select: a field-like trigger opens a panel with a search box and
    a listbox. Arrows move, Enter picks, Escape closes. The value is submitted
    under `name` with the surrounding form.
  -->
  <div ref="root" class="relative" :class="variant === 'inline' ? 'flex shrink-0' : 'w-full'" @focusout="onFocusOut">
    <button
      :id="id"
      ref="trigger"
      type="button"
      aria-haspopup="listbox"
      :aria-expanded="isOpen"
      :aria-invalid="invalid"
      :aria-describedby="describedBy"
      :aria-label="label ? `${label}: ${selected?.label ?? placeholder}` : undefined"
      class="flex items-center justify-between text-left text-base text-ink transition-colors duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ocean"
      :class="variant === 'inline'
        ? 'h-full min-h-[50px] gap-2 pl-4 pr-2'
        : ['w-full gap-3 border bg-white px-4', compact ? 'h-11' : 'h-[52px]', isOpen ? 'border-flame' : compact ? 'border-[#0F0F10]/40 hover:border-[#0F0F10]/60' : 'border-ink/40 hover:border-ink/60']"
      @click="isOpen ? close() : open()"
      @keydown.down.prevent="open"
      @keydown.up.prevent="open"
    >
      <span class="truncate" :class="selected ? '' : 'text-muted'">{{ selected?.display ?? selected?.label ?? placeholder }}</span>
      <svg
        class="size-4 shrink-0 text-ink/60 transition-transform duration-fast motion-reduce:transition-none"
        :class="isOpen ? 'rotate-180' : ''"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        aria-hidden="true"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6" />
      </svg>
    </button>

    <input
      type="text"
      :name="name"
      :value="modelValue"
      :required="required"
      tabindex="-1"
      aria-hidden="true"
      class="pointer-events-none absolute bottom-0 left-0 h-px w-full opacity-0"
      @invalid.prevent="emit('invalid')"
    />

    <div
      v-if="isOpen"
      class="absolute left-0 top-[calc(100%+0.375rem)] z-30 border border-line bg-white shadow-2xl"
      :class="variant === 'inline' ? 'w-72' : 'w-full min-w-[16rem]'"
    >
      <div class="border-b border-line p-2">
        <input
          ref="searchInput"
          v-model="query"
          type="text"
          role="combobox"
          autocomplete="off"
          aria-expanded="true"
          aria-autocomplete="list"
          :aria-controls="listId"
          :aria-activedescendant="matches[activeIndex] ? `${listId}-${activeIndex}` : undefined"
          :aria-label="searchLabel"
          :placeholder="searchLabel"
          class="h-11 w-full bg-cream px-3 text-base text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ocean"
          @keydown.down.prevent="move(1)"
          @keydown.up.prevent="move(-1)"
          @keydown.enter.prevent="pickActive"
          @keydown.esc.prevent="close"
        />
      </div>
      <ul
        :id="listId"
        ref="list"
        role="listbox"
        :aria-label="searchLabel"
        class="max-h-64 overflow-y-auto overscroll-contain py-1"
        data-lenis-prevent
      >
        <li
          v-for="(option, index) in matches"
          :id="`${listId}-${index}`"
          :key="option.value"
          role="option"
          :aria-selected="option.value === modelValue"
          class="flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-base"
          :class="[
            index === activeIndex ? 'bg-champagne/25' : '',
            option.value === modelValue ? 'font-semibold text-copper' : 'text-ink',
          ]"
          @pointermove="activeIndex = index"
          @mousedown.prevent
          @click="pick(option.value)"
        >
          <span>{{ option.label }}</span>
          <svg
            v-if="option.value === modelValue"
            class="size-4 shrink-0"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            aria-hidden="true"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="m4 10.5 4 4L16 6" />
          </svg>
        </li>
      </ul>
      <p v-if="!matches.length" class="px-4 py-3 text-sm text-muted" role="status">No results found.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  modelValue: string
  /** `display` is the shorter text the closed field shows */
  options: { value: string, label: string, display?: string }[]
  /** `inline` sits borderless inside another field, e.g. a phone code */
  variant?: 'field' | 'inline'
  /** Matches the lighter, shorter fields of modal forms */
  compact?: boolean
  /** Accessible name when no <label> points at the field */
  label?: string
  id?: string
  name?: string
  placeholder?: string
  searchLabel?: string
  required?: boolean
  invalid?: boolean
  describedBy?: string
}>(), {
  id: undefined,
  variant: 'field',
  compact: false,
  label: undefined,
  name: undefined,
  placeholder: 'Select',
  searchLabel: 'Search',
  required: false,
  invalid: false,
  describedBy: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: []
  invalid: []
}>()

const listId = useId()
const isOpen = ref(false)
const query = ref('')
const activeIndex = ref(0)
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const searchInput = ref<HTMLInputElement | null>(null)
const list = ref<HTMLElement | null>(null)

const selected = computed(() => props.options.find(option => option.value === props.modelValue))
const matches = computed(() => {
  const term = query.value.trim().toLowerCase()
  return term ? props.options.filter(option => option.label.toLowerCase().includes(term)) : props.options
})

watch(query, () => { activeIndex.value = 0 })

function scrollToActive() {
  nextTick(() => list.value?.children[activeIndex.value]?.scrollIntoView({ block: 'nearest' }))
}

async function open() {
  query.value = ''
  isOpen.value = true
  await nextTick()
  activeIndex.value = Math.max(0, props.options.findIndex(option => option.value === props.modelValue))
  searchInput.value?.focus({ preventScroll: true })
  scrollToActive()
}

function close() {
  isOpen.value = false
  trigger.value?.focus({ preventScroll: true })
}

function move(step: 1 | -1) {
  const count = matches.value.length
  if (!count) return
  activeIndex.value = (activeIndex.value + step + count) % count
  scrollToActive()
}

function pick(value: string) {
  emit('update:modelValue', value)
  close()
}

function pickActive() {
  const option = matches.value[activeIndex.value]
  if (option) pick(option.value)
}

// Leaving the whole control closes the panel and counts as a blur
function onFocusOut(event: FocusEvent) {
  if (root.value?.contains(event.relatedTarget as Node | null)) return
  isOpen.value = false
  emit('blur')
}

// Safari does not focus buttons on click, so focusout alone can miss this
function onDocumentPointerDown(event: PointerEvent) {
  if (isOpen.value && !root.value?.contains(event.target as Node)) isOpen.value = false
}
onMounted(() => document.addEventListener('pointerdown', onDocumentPointerDown))
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocumentPointerDown))
</script>
