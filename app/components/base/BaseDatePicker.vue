<template>
  <div ref="rootRef" class="relative w-full">
    <button
      :id="id"
      ref="triggerRef"
      type="button"
      :aria-expanded="open"
      :aria-controls="open ? panelId : undefined"
      :aria-label="label"
      :aria-required="required"
      :aria-invalid="invalid || undefined"
      :aria-describedby="describedBy"
      aria-haspopup="dialog"
      class="picker-trigger flex h-[50px] w-full items-center justify-between gap-3 border border-line bg-white px-4 text-left text-base transition-colors duration-fast hover:border-copper/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-copper"
      @click="toggle"
      @keydown.down.prevent="show"
      @blur="onTriggerBlur"
    >
      <span :class="modelValue ? 'text-ink' : 'text-muted'">{{ modelValue ? formatDisplay(modelValue) : placeholder }}</span>
      <svg class="pointer-events-none size-4 shrink-0 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </svg>
    </button>
    <input
      v-if="name || required"
      type="text"
      :name="name"
      :value="modelValue"
      :required="required"
      tabindex="-1"
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 h-full w-full opacity-0"
      @invalid.prevent="handleInvalid"
    />

    <!-- Stay inside an owning native dialog's top layer when used in a modal. -->
    <Teleport v-if="open" :to="portalTarget">
      <div
        :id="panelId"
        ref="panelRef"
        role="dialog"
        :aria-label="label || 'Choose a date'"
        tabindex="-1"
        data-lenis-prevent
        :style="panelStyle"
        class="fixed z-[110] max-h-[calc(100dvh-2rem)] w-[336px] max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-sm border border-line bg-white shadow-2xl focus-visible:outline-none"
        @keydown.esc.stop.prevent="close()"
      >
        <div class="px-4 pb-3 pt-4">
          <div class="mb-3 flex items-center justify-between gap-2">
            <button type="button" :class="navClass" :disabled="!canNavigate(-1)" :aria-label="choosingMonth ? 'Previous year' : 'Previous month'" @click="navigate(-1)">
              <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg>
            </button>
            <button type="button" class="flex min-h-10 items-center gap-2 rounded-sm px-2 text-sm font-semibold text-ink hover:bg-cream focus-visible:outline-copper" :aria-label="choosingMonth ? 'Show calendar days' : 'Choose month and year'" :aria-expanded="choosingMonth" @click="choosingMonth = !choosingMonth">
              <span aria-live="polite">{{ choosingMonth ? visibleMonth.getFullYear() : monthLabel }}</span>
              <svg class="size-3 text-copper" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path :d="choosingMonth ? 'm3 8 3-3 3 3' : 'm3 4 3 3 3-3'" /></svg>
            </button>
            <button type="button" :class="navClass" :disabled="!canNavigate(1)" :aria-label="choosingMonth ? 'Next year' : 'Next month'" @click="navigate(1)">
              <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg>
            </button>
          </div>

          <div v-if="choosingMonth" class="grid h-[280px] grid-cols-3 grid-rows-4 gap-2 py-2" role="group" aria-label="Choose month">
            <button v-for="(month, index) in MONTHS" :key="month" type="button" :disabled="!monthEnabled(visibleMonth.getFullYear(), index)" :aria-pressed="visibleMonth.getMonth() === index" :class="['rounded-sm text-sm font-medium transition-colors focus-visible:outline-copper disabled:cursor-not-allowed disabled:text-muted/40', visibleMonth.getMonth() === index ? 'bg-champagne text-ink' : 'text-ink enabled:hover:bg-cream']" @click="chooseMonth(index)">{{ month }}</button>
          </div>
          <div v-else role="grid" :aria-label="monthLabel" @keydown="onCalendarKeydown">
            <div class="grid grid-cols-7" role="row">
              <span v-for="day in WEEKDAYS" :key="day" role="columnheader" class="flex h-10 items-center justify-center text-[11px] font-semibold uppercase tracking-[0.04em] text-muted">{{ day }}</span>
            </div>
            <div v-for="(week, index) in weeks" :key="index" class="grid grid-cols-7" role="row">
              <div v-for="day in week" :key="day.iso" role="gridcell" :aria-selected="day.iso === modelValue">
                <button
                  type="button"
                  :data-date="day.iso"
                  :tabindex="day.iso === focusedIso ? 0 : -1"
                  :disabled="day.disabled"
                  :aria-label="formatAccessibleDate(day.iso)"
                  :aria-current="day.iso === today ? 'date' : undefined"
                  :class="dayClass(day)"
                  @focus="focusedIso = day.iso"
                  @click="select(day.iso)"
                >{{ day.day }}<span v-if="day.iso === today" class="absolute bottom-1 h-1 w-1 rounded-full bg-current" aria-hidden="true" /></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
interface CalendarDay { iso: string; day: number; disabled: boolean; outside: boolean }

const props = withDefaults(defineProps<{
  modelValue: string
  id?: string
  name?: string
  label?: string
  placeholder?: string
  /** Local ISO dates; the minimum defaults to today. */
  min?: string
  max?: string
  required?: boolean
  invalid?: boolean
  describedBy?: string
}>(), { placeholder: 'Select date', min: '', max: '', required: false, invalid: false })
const emit = defineEmits<{ 'update:modelValue': [value: string]; blur: []; invalid: [] }>()
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const navClass = 'flex size-10 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-copper hover:bg-cream focus-visible:outline-copper disabled:cursor-not-allowed disabled:opacity-30'
const panelId = `date-picker-${useId()}`
const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLButtonElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const portalTarget = shallowRef<HTMLElement | string>('body')
// Viewport coordinates are measured at runtime so the calendar cannot be clipped by a form.
const panelStyle = ref<Record<string, string>>({})
const open = ref(false)
const choosingMonth = ref(false)
const today = ref(todayIsoDate())
const visibleMonth = ref(new Date())
const focusedIso = ref('')
const minIso = computed(() => props.min || today.value)
const monthLabel = computed(() => visibleMonth.value.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }))
const { lockPageScroll, unlockPageScroll } = usePickerScrollLock(panelRef)

function isEnabled(iso: string): boolean {
  return iso >= minIso.value && (!props.max || iso <= props.max)
}
function clampDate(iso: string): string {
  const lower = iso < minIso.value ? minIso.value : iso
  return props.max && lower > props.max ? props.max : lower
}
function monthEnabled(year: number, month: number): boolean {
  const first = toIsoDate(new Date(year, month, 1))
  const last = toIsoDate(new Date(year, month + 1, 0))
  return last >= minIso.value && (!props.max || first <= props.max)
}
const weeks = computed(() => {
  const first = new Date(visibleMonth.value.getFullYear(), visibleMonth.value.getMonth(), 1)
  const start = new Date(first)
  start.setDate(1 - first.getDay())
  const days = Array.from({ length: 42 }, (_, index): CalendarDay => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)
    const iso = toIsoDate(date)
    return { iso, day: date.getDate(), disabled: !isEnabled(iso), outside: date.getMonth() !== first.getMonth() }
  })
  return Array.from({ length: 6 }, (_, index) => days.slice(index * 7, index * 7 + 7))
})
function dayClass(day: CalendarDay): string[] {
  return [
    'relative flex h-10 w-full items-center justify-center rounded-sm text-sm transition-colors duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-copper disabled:cursor-not-allowed disabled:text-muted/30',
    day.iso === props.modelValue ? 'bg-copper font-semibold text-white' : day.outside ? 'text-muted/60 enabled:hover:bg-cream' : 'text-ink enabled:hover:bg-champagne/50',
    day.iso === today.value && day.iso !== props.modelValue ? 'font-semibold text-copper' : '',
  ]
}
function formatDisplay(iso: string): string {
  return isoToDate(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
function formatAccessibleDate(iso: string): string {
  return isoToDate(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}
function place() {
  const box = triggerRef.value?.getBoundingClientRect()
  if (!box) return
  const width = panelRef.value?.offsetWidth ?? Math.min(336, window.innerWidth - 32)
  const height = panelRef.value?.offsetHeight ?? Math.min(362, window.innerHeight - 32)
  const top = window.innerHeight - box.bottom - 8 >= height || box.top < height + 8
    ? Math.min(box.bottom + 8, window.innerHeight - height - 16)
    : box.top - height - 8
  panelStyle.value = {
    top: `${Math.max(16, top)}px`,
    left: `${Math.max(16, Math.min(box.left, document.documentElement.clientWidth - width - 16))}px`,
  }
}
async function focusDay() {
  await nextTick()
  if (!open.value) return
  const day = panelRef.value?.querySelector<HTMLButtonElement>(`[data-date="${focusedIso.value}"]:not(:disabled)`)
  ;(day ?? panelRef.value)?.focus({ preventScroll: true })
}
async function show() {
  if (open.value) return
  today.value = todayIsoDate()
  focusedIso.value = clampDate(props.modelValue || today.value)
  visibleMonth.value = isoToDate(focusedIso.value)
  choosingMonth.value = false
  portalTarget.value = rootRef.value?.closest('dialog') ?? 'body'
  lockPageScroll()
  place()
  open.value = true
  await nextTick()
  if (!open.value) return
  place()
  await focusDay()
}
function toggle() { if (open.value) close(); else void show() }
function close(restoreFocus = true) {
  if (!open.value) return
  open.value = false
  unlockPageScroll()
  if (restoreFocus) triggerRef.value?.focus({ preventScroll: true })
  emit('blur')
}
function select(iso: string) {
  if (!isEnabled(iso)) return
  emit('update:modelValue', iso)
  close()
}
function handleInvalid() { emit('invalid'); triggerRef.value?.focus({ preventScroll: true }) }
function canNavigate(step: number): boolean {
  const year = visibleMonth.value.getFullYear()
  const month = visibleMonth.value.getMonth()
  if (!choosingMonth.value) return monthEnabled(year, month + step)
  const nextYear = year + step
  return toIsoDate(new Date(nextYear, 11, 31)) >= minIso.value && (!props.max || toIsoDate(new Date(nextYear, 0, 1)) <= props.max)
}
function navigate(step: number) {
  if (!canNavigate(step)) return
  visibleMonth.value = new Date(visibleMonth.value.getFullYear() + (choosingMonth.value ? step : 0), visibleMonth.value.getMonth() + (choosingMonth.value ? 0 : step), 1)
  focusedIso.value = clampDate(toIsoDate(visibleMonth.value))
}
function chooseMonth(month: number) {
  visibleMonth.value = new Date(visibleMonth.value.getFullYear(), month, 1)
  focusedIso.value = clampDate(toIsoDate(visibleMonth.value))
  choosingMonth.value = false
  void focusDay()
}
function onCalendarKeydown(event: KeyboardEvent) {
  const date = isoToDate(focusedIso.value)
  const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -date.getDay(), End: 6 - date.getDay() }
  let next: string
  if (event.key in offsets) next = addDaysIso(focusedIso.value, offsets[event.key] ?? 0)
  else if (event.key === 'PageUp' || event.key === 'PageDown') {
    const shift = (event.key === 'PageUp' ? -1 : 1) * (event.shiftKey ? 12 : 1)
    const lastDay = new Date(date.getFullYear(), date.getMonth() + shift + 1, 0).getDate()
    next = toIsoDate(new Date(date.getFullYear(), date.getMonth() + shift, Math.min(date.getDate(), lastDay)))
  } else return
  event.preventDefault()
  focusedIso.value = clampDate(next)
  visibleMonth.value = isoToDate(focusedIso.value)
  void focusDay()
}
function isInside(target: EventTarget | null): boolean {
  return target instanceof Node && !!(rootRef.value?.contains(target) || panelRef.value?.contains(target))
}
function onOutsidePointer(event: PointerEvent) { if (open.value && !isInside(event.target)) close(false) }
function onFocusIn(event: FocusEvent) { if (open.value && !isInside(event.target)) close(false) }
function onTriggerBlur(event: FocusEvent) { if (!open.value && !isInside(event.relatedTarget)) emit('blur') }
function onViewportChange() { if (open.value) place() }
onMounted(() => {
  document.addEventListener('pointerdown', onOutsidePointer)
  document.addEventListener('focusin', onFocusIn)
  window.addEventListener('resize', onViewportChange)
  window.addEventListener('scroll', onViewportChange, true)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onOutsidePointer)
  document.removeEventListener('focusin', onFocusIn)
  window.removeEventListener('resize', onViewportChange)
  window.removeEventListener('scroll', onViewportChange, true)
})
</script>
