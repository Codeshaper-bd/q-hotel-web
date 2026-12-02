<template>
  <!--
    Time field with a clock-dial picker (Material style): the field shows the
    chosen time; clicking it drops down a white panel under the field with
    hour and minute boxes (click the clock, or type the numbers), an AM/PM
    switch and a clock face: pick the hour, then the minute.
    Gives and takes "HH:MM" (24 hour), the format the booking API wants, and
    submits it under `name` with the form.
  -->
  <div :id="id" ref="root" class="relative w-full" @focusout="onFocusOut">
    <button
      ref="trigger"
      type="button"
      :aria-label="label"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      class="flex h-[50px] w-full items-center justify-between gap-3 border border-[#D9D9D9] bg-white px-4 text-left text-base outline-none focus:outline-none"
      @click="openPicker"
    >
      <span :class="modelValue ? 'text-ink' : 'text-[#A3A3A3]'">{{ displayValue || placeholder }}</span>
      <svg class="size-4 shrink-0 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    </button>

    <!-- Carries the value into the form and lets `required` show the browser's own message -->
    <input
      type="text"
      :name="name"
      :value="modelValue"
      :required="required"
      tabindex="-1"
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 h-full w-full opacity-0"
      @invalid.prevent="emit('invalid')"
    />

    <!-- Drops down under the field (above it when there is no room below) -->
    <Teleport to="body">
    <div
      v-if="isOpen"
      ref="panel"
      role="dialog"
      :aria-label="label"
      tabindex="-1"
      :style="panelStyle"
      class="fixed z-[100] w-[328px] max-w-[calc(100vw-2rem)] select-none border border-line bg-white p-5 shadow-2xl outline-none"
      @keydown.esc.prevent="cancel"
    >
      <p class="text-xs font-medium uppercase tracking-[0.1em] text-ink/60">Select time</p>

      <div class="mt-4 flex items-center gap-2">
        <input
          ref="hourInput"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          maxlength="2"
          aria-label="Hour"
          :value="editing === 'hour' ? hourText : pad(draft.hour)"
          :class="['h-[64px] w-full min-w-0 flex-1 border-0 text-center font-sans text-4xl font-light outline-none transition-colors duration-fast focus-visible:outline-none', mode === 'hour' ? 'bg-champagne/30 text-copper' : 'bg-ink/5 text-ink']"
          @focus="startEditing('hour', $event)"
          @input="onType('hour', $event)"
          @wheel="onWheel('hour', $event)"
          @keydown.up.prevent="adjustValue('hour', 1)"
          @keydown.down.prevent="adjustValue('hour', -1)"
          @blur="stopEditing"
          @keydown.enter.prevent="confirm"
        />
        <span class="text-3xl text-ink/70" aria-hidden="true">:</span>
        <input
          ref="minuteInput"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          maxlength="2"
          aria-label="Minute"
          :value="editing === 'minute' ? minuteText : pad(draft.minute)"
          :class="['h-[64px] w-full min-w-0 flex-1 border-0 text-center font-sans text-4xl font-light outline-none transition-colors duration-fast focus-visible:outline-none', mode === 'minute' ? 'bg-champagne/30 text-copper' : 'bg-ink/5 text-ink']"
          @focus="startEditing('minute', $event)"
          @input="onType('minute', $event)"
          @wheel="onWheel('minute', $event)"
          @keydown.up.prevent="adjustValue('minute', 1)"
          @keydown.down.prevent="adjustValue('minute', -1)"
          @blur="stopEditing"
          @keydown.enter.prevent="confirm"
        />
        <div class="flex h-[64px] w-14 shrink-0 flex-col border border-ink/20" role="group" aria-label="AM or PM">
          <button
            v-for="period in PERIODS"
            :key="period"
            type="button"
            :aria-pressed="draft.period === period"
            :class="['flex-1 text-sm font-medium transition-colors duration-fast', draft.period === period ? 'bg-champagne/30 text-copper' : 'text-ink/70 hover:bg-ink/5']"
            @click="draft.period = period"
          >
            {{ period }}
          </button>
        </div>
      </div>

      <svg
        ref="dial"
        viewBox="0 0 256 256"
        class="mx-auto mt-5 block size-60 touch-none rounded-full bg-ink/5"
        role="img"
        :aria-label="mode === 'hour' ? 'Choose the hour' : 'Choose the minute'"
        @pointerdown="onDialDown"
        @pointermove="onDialMove"
        @pointerup="onDialUp"
      >
        <line x1="128" y1="128" :x2="knob.x" :y2="knob.y" class="stroke-copper/60" stroke-width="2" />
        <circle cx="128" cy="128" r="4" class="fill-copper/70" />
        <circle :cx="knob.x" :cy="knob.y" r="20" class="fill-champagne" />
        <circle v-if="!onNumber" :cx="knob.x" :cy="knob.y" r="3" class="fill-copper" />
        <text
          v-for="item in numbers"
          :key="item.value"
          :x="item.x"
          :y="item.y"
          text-anchor="middle"
          dominant-baseline="central"
          :class="['pointer-events-none text-[15px]', item.selected ? 'fill-ink font-semibold' : 'fill-ink/80']"
        >
          {{ item.text }}
        </text>
      </svg>

      <div class="mt-4 flex justify-end gap-6 text-sm font-semibold uppercase tracking-[0.06em] text-copper">
        <button type="button" class="px-2 py-2 hover:text-ink" @click="cancel">Cancel</button>
        <button type="button" class="px-2 py-2 hover:text-ink" @click="confirm">OK</button>
      </div>
    </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  /** "HH:MM", 24 hour; empty until a time is picked */
  modelValue: string
  id?: string
  name?: string
  label?: string
  placeholder?: string
  required?: boolean
}>(), {
  id: undefined,
  name: undefined,
  label: 'Select time',
  placeholder: 'Select time',
  required: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: []
  invalid: []
}>()

const PERIODS = ['AM', 'PM'] as const
type Period = typeof PERIODS[number]

const CENTER = 128
const NUMBER_RADIUS = 100

const pad = (value: number) => String(value).padStart(2, '0')

const isOpen = ref(false)
const mode = ref<'hour' | 'minute'>('hour')
const draft = reactive({ hour: 12, minute: 0, period: 'AM' as Period })
const trigger = ref<HTMLElement | null>(null)
const panel = ref<HTMLElement | null>(null)
const dial = ref<SVGSVGElement | null>(null)
const hourInput = ref<HTMLInputElement | null>(null)
const minuteInput = ref<HTMLInputElement | null>(null)
const panelStyle = ref<Record<string, string>>({})
const { lockPageScroll, unlockPageScroll } = usePickerScrollLock()

/** While a box is being typed in, its text is kept as typed ("1" before "10") */
const editing = ref<'hour' | 'minute' | null>(null)
const hourText = ref('')
const minuteText = ref('')

const displayValue = computed(() => {
  const match = /^(\d{2}):(\d{2})$/.exec(props.modelValue)
  if (!match) return ''
  const hours = Number(match[1])
  return `${pad(hours % 12 || 12)}:${match[2]} ${hours >= 12 ? 'PM' : 'AM'}`
})

function load() {
  const match = /^(\d{2}):(\d{2})$/.exec(props.modelValue)
  if (match) {
    const hours = Number(match[1])
    draft.hour = hours % 12 || 12
    draft.minute = Number(match[2])
    draft.period = hours >= 12 ? 'PM' : 'AM'
  } else {
    draft.hour = 12
    draft.minute = 0
    draft.period = 'AM'
  }
}

function openPicker() {
  if (isOpen.value) return cancel()

  load()
  mode.value = 'hour'
  // Above the field when the panel would run off the bottom of the screen
  isOpen.value = true
  lockPageScroll()
  place()
  nextTick(() => {
    place()
    panel.value?.focus({ preventScroll: true })
  })
}

/** Fixed under the field (above it when the screen has no room below), kept in
 *  place on scroll/resize; fixed + body so no parent can clip it */
function place() {
  const box = trigger.value?.getBoundingClientRect()
  if (!box) return
  const height = panel.value?.offsetHeight ?? 470
  const width = Math.min(328, window.innerWidth - 32)
  const below = window.innerHeight - box.bottom - 8
  const top = below >= height || box.top < height + 8
    ? Math.min(box.bottom + 8, Math.max(8, window.innerHeight - height - 8))
    : box.top - height - 8
  const left = Math.min(Math.max(8, box.left), window.innerWidth - width - 8)
  panelStyle.value = { top: `${Math.max(8, top)}px`, left: `${left}px` }
}

function close() {
  isOpen.value = false
  editing.value = null
  unlockPageScroll()
  nextTick(() => trigger.value?.focus({ preventScroll: true }))
}

function cancel() {
  close()
}

function confirm() {
  stopEditing()
  const base = draft.hour % 12
  emit('update:modelValue', `${pad(draft.period === 'PM' ? base + 12 : base)}:${pad(draft.minute)}`)
  close()
}

function onFocusOut(event: FocusEvent) {
  // Leaving the field (not moving into the panel) counts as a blur
  const next = event.relatedTarget as Node | null
  if (!isOpen.value && !(next && (event.currentTarget as Node).contains(next))) emit('blur')
}

const root = ref<HTMLElement | null>(null)
function onDocumentPointerDown(event: PointerEvent) {
  const target = event.target as Node
  if (isOpen.value && !root.value?.contains(target) && !panel.value?.contains(target)) cancel()
}
const onViewportChange = () => { if (isOpen.value) place() }
onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown)
  window.addEventListener('scroll', onViewportChange, true)
  window.addEventListener('resize', onViewportChange)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  window.removeEventListener('scroll', onViewportChange, true)
  window.removeEventListener('resize', onViewportChange)
})

function startEditing(which: 'hour' | 'minute', event: FocusEvent) {
  editing.value = which
  mode.value = which
  if (which === 'hour') hourText.value = pad(draft.hour)
  else minuteText.value = pad(draft.minute)
  ;(event.target as HTMLInputElement).select()
}

function stopEditing() {
  editing.value = null
}

function onWheel(which: 'hour' | 'minute', event: WheelEvent) {
  if (event.ctrlKey || event.deltaY === 0) return

  event.preventDefault()
  adjustValue(which, event.deltaY < 0 ? 1 : -1)
}

function adjustValue(which: 'hour' | 'minute', step: 1 | -1) {
  mode.value = which

  if (which === 'hour') {
    draft.hour = Math.min(12, Math.max(1, draft.hour + step))
    hourText.value = pad(draft.hour)
  } else {
    draft.minute = Math.min(59, Math.max(0, draft.minute + step))
    minuteText.value = pad(draft.minute)
  }
}

/** Typed numbers: hours 1-12 (13-23 count as 24 hour and set PM), minutes 0-59 */
function onType(which: 'hour' | 'minute', event: Event) {
  const input = event.target as HTMLInputElement
  const digits = input.value.replace(/\D/g, '').slice(0, 2)
  input.value = digits
  if (which === 'hour') hourText.value = digits
  else minuteText.value = digits
  if (!digits) return

  const typed = Number(digits)
  if (which === 'hour') {
    if (typed >= 13 && typed <= 23) {
      draft.hour = typed - 12
      draft.period = 'PM'
    } else if (typed >= 1 && typed <= 12) {
      draft.hour = typed
    } else if (typed === 0 && digits.length === 2) {
      draft.hour = 12
      draft.period = 'AM'
    }
    // Two digits typed: on to the minutes
    if (digits.length === 2) minuteInput.value?.focus({ preventScroll: true })
  } else {
    draft.minute = Math.min(59, typed)
  }
}

function polar(angleDegrees: number, radius: number) {
  const radians = (angleDegrees - 90) * (Math.PI / 180)
  return { x: CENTER + radius * Math.cos(radians), y: CENTER + radius * Math.sin(radians) }
}

/** Numbers around the face: hours 1-12, or minutes in fives */
const numbers = computed(() => {
  if (mode.value === 'hour') {
    return Array.from({ length: 12 }, (_, index) => {
      const hour = index + 1
      return { value: hour, text: String(hour), selected: draft.hour === hour, ...polar((hour % 12) * 30, NUMBER_RADIUS) }
    })
  }
  return Array.from({ length: 12 }, (_, index) => {
    const minute = index * 5
    return { value: minute, text: pad(minute), selected: draft.minute === minute, ...polar(minute * 6, NUMBER_RADIUS) }
  })
})

const knob = computed(() =>
  mode.value === 'hour'
    ? polar((draft.hour % 12) * 30, NUMBER_RADIUS)
    : polar(draft.minute * 6, NUMBER_RADIUS),
)
/** A minute off the numbers (e.g. 07) shows a dot in the knob instead */
const onNumber = computed(() => mode.value === 'hour' || draft.minute % 5 === 0)

function pick(event: PointerEvent) {
  const box = dial.value?.getBoundingClientRect()
  if (!box) return

  const x = event.clientX - (box.left + box.width / 2)
  const y = event.clientY - (box.top + box.height / 2)
  const degrees = (Math.atan2(y, x) * 180 / Math.PI + 90 + 360) % 360

  if (mode.value === 'hour') {
    draft.hour = Math.round(degrees / 30) % 12 || 12
  } else {
    draft.minute = Math.round(degrees / 6) % 60
  }
}

let dragging = false
function onDialDown(event: PointerEvent) {
  dragging = true
  ;(event.currentTarget as Element).setPointerCapture(event.pointerId)
  pick(event)
}
function onDialMove(event: PointerEvent) {
  if (dragging) pick(event)
}
function onDialUp(event: PointerEvent) {
  if (!dragging) return
  dragging = false
  pick(event)
  // Choosing the hour moves straight on to the minute
  if (mode.value === 'hour') mode.value = 'minute'
}

onBeforeUnmount(() => {
  dragging = false
})
</script>

<style scoped>
button:focus,
button:focus-visible {
  outline: none;
}
</style>
