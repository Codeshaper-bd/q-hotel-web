<template>
  <!--
    Event space reservation modal. Built on BaseModal (native <dialog>
    shell: focus trap, inert background, Esc-to-close, focus restore, Lenis
    frozen and page locked while open).

    Two-panel editorial layout: a warm ivory information panel (eyebrow, serif
    heading, phone callout, venue photograph) beside the white reservation
    form. From lg the fields share rows so a booking fits without scrolling;
    only extra dates or very short windows scroll the form column. On smaller
    screens the whole panel scrolls as one column.
  -->
  <BaseModal
    v-model="open"
    labelled-by="event-reservation-dialog-title"
    close-label="Close reservation dialog"
    max-width-class="max-w-[1232px]"
    close-button-class="absolute right-4 top-4 z-20 flex size-8 items-center justify-center bg-[#F9F0DB]/70 text-[#0F0F10] transition-colors duration-200 hover:bg-[#F9F0DB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C87532] lg:right-6 lg:top-6"
    close-icon-class="size-5"
    @close="emit('close')"
  >
    <div
      data-lenis-prevent-wheel
      class="grid max-h-[90dvh] w-full overflow-y-auto bg-white lg:max-h-[94dvh] lg:grid-cols-[320px_1fr] lg:overflow-hidden xl:grid-cols-[460px_1fr]"
    >
      <!-- ========================= -->
      <!-- LEFT INFORMATION PANEL -->
      <!-- ========================= -->
      <!-- Figma: the venue photograph fills the whole panel; an ivory wash
           (97% at 38% height, clear by 58%) lets the text sit on it. Phones
           and tablets skip the photograph and keep the plain ivory panel. -->
      <aside class="relative flex flex-col overflow-hidden bg-[#F9F0DB]">
        <BaseImage
          :src="selectedHall?.images[0]?.src ?? '/images/meetings/banquet-hall-1.png'"
          :alt="`${selectedHall?.name ?? 'Event venue'} at Q Hotel Dhaka`"
          :width="600"
          :height="1100"
          sizes="lg:600px"
          class="absolute inset-0 hidden lg:block"
        />
        <div
          class="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(180deg,rgba(249,240,219,0.97)_38.19%,rgba(249,240,219,0)_57.898%)] lg:block"
          aria-hidden="true"
        />

        <div class="relative z-10 px-5 pb-6 pt-6 sm:px-6 sm:pt-7 lg:px-8 lg:pb-0 lg:pt-8">
          <div>
            <p class="text-xs font-normal uppercase leading-5 text-[#A75B27] sm:text-sm">
              Reserve Your Event
            </p>

            <span class="mt-2.5 block h-px w-[83px] bg-[#A75B27]" />
          </div>

          <h2
            id="event-reservation-dialog-title"
            class="mt-4 sm:mt-6 max-w-[340px] font-display text-[22px] font-semibold capitalize leading-tight text-[#0F0F10] sm:text-[32px] lg:text-[36px] lg:leading-[44px]"
          >
            Plan Your Perfect Event
          </h2>

          <p class="mt-3 sm:mt-5 max-w-[333px] text-sm leading-6 text-[#373737] sm:text-base">
            Let us create an exceptional experience for your meeting,
            celebration or special occasion
          </p>

          <a
            v-if="phoneNumber"
            :href="`tel:${phoneNumber.replace(/[^+\d]/g, '')}`"
            class="group mt-4 flex flex-col items-start gap-2.5 sm:mt-6 sm:flex-row sm:items-center border border-[#C9752D] bg-[#F9F0DB]/95 p-3.5 sm:p-[18px] lg:p-3 xl:p-[18px] transition-colors duration-200 hover:bg-[#C87532]/5 lg:min-h-[88px]"
          >
            <span
              class="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#A75B27]"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g clip-path="url(#clip0_4701_4280_event)">
                  <path
                    d="M7.58398 1.16602C8.97637 1.16602 10.3117 1.71914 11.2963 2.7037C12.2809 3.68827 12.834 5.02363 12.834 6.41602"
                    stroke="#0F0F10"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M7.58398 3.5C8.35753 3.5 9.0994 3.80729 9.64638 4.35427C10.1934 4.90125 10.5007 5.64312 10.5007 6.41667"
                    stroke="#0F0F10"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M8.06802 9.66402C8.18849 9.71934 8.32422 9.73198 8.45284 9.69986C8.58146 9.66773 8.69529 9.59275 8.7756 9.48727L8.98268 9.21602C9.09135 9.07112 9.23227 8.95352 9.39427 8.87252C9.55627 8.79152 9.7349 8.74935 9.91602 8.74935H11.666C11.9754 8.74935 12.2722 8.87227 12.491 9.09106C12.7098 9.30985 12.8327 9.6066 12.8327 9.91602V11.666C12.8327 11.9754 12.7098 12.2722 12.491 12.491C12.2722 12.7098 11.9754 12.8327 11.666 12.8327C8.88124 12.8327 6.21053 11.7264 4.24139 9.7573C2.27226 7.78817 1.16602 5.11746 1.16602 2.33268C1.16602 2.02326 1.28893 1.72652 1.50772 1.50772C1.72652 1.28893 2.02326 1.16602 2.33268 1.16602H4.08268C4.3921 1.16602 4.68885 1.28893 4.90764 1.50772C5.12643 1.72652 5.24935 2.02326 5.24935 2.33268V4.08268C5.24935 4.2638 5.20718 4.44243 5.12618 4.60443C5.04518 4.76643 4.92758 4.90734 4.78268 5.01602L4.50968 5.22077C4.40259 5.30254 4.32711 5.41886 4.29606 5.54997C4.26501 5.68108 4.28031 5.8189 4.33935 5.94002C5.13658 7.55927 6.44776 8.86881 8.06802 9.66402Z"
                    stroke="#0F0F10"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_4701_4280_event">
                    <rect width="14" height="14" fill="white" />
                  </clipPath>
                </defs>
              </svg>
            </span>

            <span>
              <span class="block text-sm font-medium leading-6 text-[#0F0F10] sm:text-base">
                Prefer To Reserve By Phone?
              </span>

              <span class="block text-sm leading-6 text-[#0F0F10] sm:text-base">
                Call us at
                <strong class="whitespace-nowrap font-medium text-[#A75B27]">
                  {{ phoneNumber }}
                </strong>
              </span>
            </span>
          </a>
        </div>
      </aside>

      <!-- ========================= -->
      <!-- RIGHT RESERVATION FORM -->
      <!-- ========================= -->
      <section
        class="flex flex-col bg-white lg:h-[min(752px,94dvh)] lg:min-h-0 lg:overflow-hidden"
      >
        <form
          ref="formRef"
          class="event-form flex flex-col lg:min-h-0 lg:flex-1"
          :aria-busy="submitting"
          @submit.prevent="submitForm"
        >
          <!-- Fields scroll on their own (lg), clear of the close button -->
          <div class="event-scroll px-5 pb-8 pt-6 sm:px-7 sm:pt-7 lg:mt-16 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:px-8 lg:pt-1 xl:pl-[60px]">
          <div class="space-y-5">
            <!-- One block per date and time; a booking can span several. The
                 event type sits beside the first date's guests -->
            <fieldset
              v-for="(slot, slotIndex) in form.slots"
              :key="slot.key"
              :class="slotIndex ? 'border-t border-dashed border-[#0F0F10]/15 pt-3.5' : ''"
            >
              <legend class="sr-only">Date {{ slotIndex + 1 }}</legend>

              <div v-if="slotIndex" class="mb-3 flex items-center justify-between gap-4">
                <p class="text-sm font-medium uppercase text-[#A75B27]" aria-hidden="true">Date {{ slotIndex + 1 }}</p>
                <button
                  type="button"
                  class="text-sm uppercase text-[#505155] underline underline-offset-4 transition-colors duration-200 hover:text-[#B3261E]"
                  :aria-label="`Remove date ${slotIndex + 1}`"
                  @click="removeSlot(slotIndex)"
                >
                  Remove
                </button>
              </div>

              <div class="grid gap-x-4 gap-y-5 sm:grid-cols-2">
                <div>
                  <label :for="`event-date-${slot.key}`" class="form-label">Event Date</label>
                  <BaseDatePicker
                    :id="`event-date-${slot.key}`"
                    v-model="slot.date"
                    class="compact-picker"
                    placeholder="Select date"
                  />
                </div>

                <div role="group" :aria-labelledby="`event-time-${slot.key}`">
                  <p :id="`event-time-${slot.key}`" class="form-label">Event Time</p>
                  <div class="grid grid-cols-2 gap-2">
                    <div>
                      <label :for="`event-start-${slot.key}`" class="sr-only">Start time</label>
                      <BaseTimePicker
                        :id="`event-start-${slot.key}`"
                        v-model="slot.startTime"
                        class="compact-picker"
                        placeholder="Start"
                        start="08:00"
                        end="23:00"
                      />
                    </div>
                    <div>
                      <label :for="`event-end-${slot.key}`" class="sr-only">End time</label>
                      <BaseTimePicker
                        :id="`event-end-${slot.key}`"
                        v-model="slot.endTime"
                        class="compact-picker"
                        placeholder="End"
                        start="08:30"
                        end="23:30"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label :for="`event-guests-${slot.key}`" class="form-label">Number of Guests</label>
                  <input
                    :id="`event-guests-${slot.key}`"
                    v-model.number="slot.guests"
                    type="number"
                    inputmode="numeric"
                    min="1"
                    max="5000"
                    step="1"
                    required
                    class="form-input"
                  />
                </div>

                <div v-if="slotIndex === 0">
                  <label for="event-type" class="form-label">Event Type</label>
                  <BaseSelect
                    id="event-type"
                    v-model="form.eventType"
                    name="eventType"
                    :options="eventTypeChoices"
                    search-label="Search event type"
                    required
                    compact
                  />
                  <p v-if="fieldErrors.eventType" role="alert" class="form-error">{{ fieldErrors.eventType }}</p>
                </div>
              </div>

              <p v-for="message in slotErrors(slotIndex)" :key="message" role="alert" class="form-error">
                {{ message }}
              </p>
            </fieldset>

            <button
              v-if="form.slots.length < MAX_SLOTS"
              type="button"
              class="!mt-2 text-sm font-medium uppercase text-[#A75B27] underline-offset-4 hover:underline"
              @click="addSlot"
            >
              + Add another date
            </button>

            <div class="grid gap-x-4 gap-y-5 sm:grid-cols-2">
              <div>
                <label for="event-email" class="form-label">Email Address</label>
                <input
                  id="event-email"
                  v-model.trim="form.email"
                  name="email"
                  type="email"
                  required
                  maxlength="190"
                  autocomplete="email"
                  placeholder="Someone@gmail.com"
                  class="form-input"
                />
                <p v-if="fieldErrors.email" role="alert" class="form-error">{{ fieldErrors.email }}</p>
              </div>

              <div>
                <label for="event-venue" class="form-label">Venue/ Space</label>
                <BaseSelect
                  id="event-venue"
                  v-model="hallValue"
                  name="hallId"
                  :options="hallOptions"
                  search-label="Search venue"
                  required
                  compact
                />
                <p v-if="fieldErrors.hallId" role="alert" class="form-error">{{ fieldErrors.hallId }}</p>
              </div>

              <div>
                <label for="event-name" class="form-label">Name</label>
                <input
                  id="event-name"
                  v-model.trim="form.name"
                  name="name"
                  type="text"
                  required
                  maxlength="150"
                  autocomplete="name"
                  placeholder="Your name"
                  class="form-input"
                />
                <p v-if="fieldErrors.name" role="alert" class="form-error">{{ fieldErrors.name }}</p>
              </div>

              <div>
                <label for="event-phone" class="form-label">Phone Number</label>
                <input
                  id="event-phone"
                  v-model.trim="form.phone"
                  name="phone"
                  type="tel"
                  required
                  maxlength="40"
                  autocomplete="tel"
                  placeholder="+880 1XXXXXXXXX"
                  class="form-input"
                />
                <p v-if="fieldErrors.phone" role="alert" class="form-error">{{ fieldErrors.phone }}</p>
              </div>
            </div>

            <div>
              <label for="event-request" class="form-label">Special Request (Optional)</label>
              <textarea
                id="event-request"
                v-model.trim="form.note"
                name="note"
                maxlength="1000"
                placeholder="Add special request"
                class="form-input !h-[88px] resize-none py-3"
              />
              <p v-if="fieldErrors.note" role="alert" class="form-error">{{ fieldErrors.note }}</p>
            </div>
          </div>

          <div class="mt-5 flex items-center gap-1.5">
            <svg
                class="shrink-0"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M10 17.5C14.1421 17.5 17.5 14.1421 17.5 10C17.5 5.85786 14.1421 2.5 10 2.5C5.85786 2.5 2.5 5.85786 2.5 10C2.5 14.1421 5.85786 17.5 10 17.5Z"
                  stroke="black"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <path
                  d="M10 13.332H10.01V13.342H10V13.332Z"
                  stroke="black"
                  stroke-width="1.5"
                  stroke-linejoin="round"
                />
                <path
                  d="M10 10.0013V6.66797"
                  stroke="black"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>

            <p class="text-sm font-medium leading-6 text-[#0F0F10] sm:text-base">
              Your information is secure and will be kept confidential.
            </p>
          </div>

          </div>

          <!-- The dialog's footer: below the scrolling fields from lg, pinned to
               the bottom of the scrolling panel on smaller screens. Errors sit
               with it so they are seen from anywhere in the form -->
          <div class="sticky bottom-0 z-20 shrink-0 bg-white px-5 py-3 sm:py-4 shadow-[0_-6px_14px_-8px_rgba(15,15,16,0.08)] sm:px-7 lg:static lg:px-8 xl:pl-[60px]">
            <p v-if="validationError || errorMessage" role="alert" class="form-error !mb-3 !mt-0">
              {{ validationError || errorMessage }}
            </p>
            <div class="grid grid-cols-2 gap-3 sm:gap-4">
            <BaseArrowCta
              variant="gold"
              label-class="flex-1 justify-center whitespace-nowrap !min-h-11 !px-2 !text-[13px] !font-medium sm:!min-h-12 sm:!px-6 sm:!text-sm"
              background-class="!bg-[#E9C588] group-hover:!bg-gold"
              class="w-full !gap-1 max-sm:[&_.arrow-cta-icon]:hidden"
              :disabled="submitting"
              @click="handleBookClick"
            >
              {{ submitting ? "Booking…" : "Book Space" }}
            </BaseArrowCta>

            <BaseArrowCta
              variant="gold-outline"
              label-class="flex-1 justify-center whitespace-nowrap !min-h-11 !px-2 !text-[13px] !font-medium sm:!min-h-12 sm:!px-6 sm:!text-sm"
              border-class="!border-[#D78C38]"
              class="w-full !gap-1 max-sm:[&_.arrow-cta-icon]:hidden"
              :disabled="submitting"
              @click="open = false"
            >
              Go Back
            </BaseArrowCta>
            </div>
          </div>
        </form>
      </section>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import type {
  EventBookingRequest,
  EventBookingSlot,
  EventHall,
} from "#shared/types/eventHall";
import type { FieldErrors } from "#shared/types/form";

const props = withDefaults(
  defineProps<{
    /** v-model: `true` opens the modal */
    modelValue: boolean;
    halls: EventHall[];
    /** The hall pre-selected each time the modal opens */
    hallId: number;
    /** Parent-driven busy state: disables both actions while a booking is sent */
    submitting?: boolean;
    errorMessage?: string;
    fieldErrors?: FieldErrors;
    /** Changes after each accepted booking, which clears the form */
    submissionCount?: number;
  }>(),
  {
    submitting: false,
    errorMessage: "",
    fieldErrors: () => ({}),
    submissionCount: 0,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: boolean];
  submit: [request: EventBookingRequest];
  close: [];
}>();

/** Shown only while the settings cannot be loaded */
const FALLBACK_PHONE_NUMBER = "+88-01713377700";

const settings = useSiteSettings();
/** The admin's primary phone; null hides the call prompt when none is set */
const phoneNumber = computed(() =>
  settings.value ? settings.value.contact.phonePrimary : FALLBACK_PHONE_NUMBER,
);

/** Pass-through v-model so closing (Go Back / BaseModal close paths) syncs
 *  with the parent's bound state */
const open = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit("update:modelValue", value),
});

const MAX_SLOTS = 20;
const DEFAULT_GUESTS = 10;

const eventTypeOptions = [
  "Meeting",
  "Conference",
  "Seminar",
  "Workshop",
  "Reception",
  "Wedding",
  "Birthday Celebration",
  "Corporate Event",
  "Other",
];

type FormSlot = EventBookingSlot & { key: number };

let nextSlotKey = 0;

function createSlot(): FormSlot {
  return { key: nextSlotKey++, date: "", startTime: "", endTime: "", guests: DEFAULT_GUESTS };
}

function createForm() {
  return {
    hallId: props.hallId,
    slots: [createSlot()],
    eventType: "Meeting",
    name: "",
    phone: "",
    email: "",
    note: "",
  };
}

const form = reactive(createForm());

// BaseSelect works with strings; the booking API takes a numeric hall id
const hallValue = computed({
  get: () => String(form.hallId),
  set: (value: string) => {
    form.hallId = Number(value);
  },
});
const hallOptions = computed(() =>
  props.halls.map((hall) => ({ value: String(hall.id), label: hall.name })),
);
const eventTypeChoices = eventTypeOptions.map((type) => ({ value: type, label: type }));

/** The venue being booked: the one clicked, then whatever the form selects */
const selectedHall = computed(
  () => props.halls.find((hall) => hall.id === form.hallId) ?? props.halls[0],
);

/** This modal instance is shared across every hall's "Book Space" button, so
 *  the selection follows whichever one was clicked each time it opens */
watch(open, (isOpen) => {
  if (isOpen) {
    form.hallId = props.hallId;
    validationError.value = "";
  }
});

watch(
  () => props.submissionCount,
  () => Object.assign(form, createForm()),
);

async function addSlot() {
  form.slots.push(createSlot());
  await nextTick();
  formRef.value
    ?.querySelector("fieldset:last-of-type")
    ?.scrollIntoView({ block: "nearest" });
}

function removeSlot(index: number) {
  form.slots.splice(index, 1);
}

function slotErrors(index: number): string[] {
  return Object.entries(props.fieldErrors)
    .filter(([field]) => field === `slots.${index}` || field.startsWith(`slots.${index}.`))
    .map(([, message]) => message);
}

const formRef = ref<HTMLFormElement | null>(null);

/** Custom pickers are buttons, so native required validation no longer
 *  applies; the missing-field message is surfaced inline instead */
const validationError = ref("");

function findSlotProblem(): string {
  for (const [index, slot] of form.slots.entries()) {
    const label = form.slots.length > 1 ? ` for date ${index + 1}` : "";
    if (!slot.date) return `Please choose a date${label}.`;
    if (!slot.startTime) return `Please choose a start time${label}.`;
    if (!slot.endTime) return `Please choose an end time${label}.`;
    if (slot.endTime <= slot.startTime) return `The end time must be after the start time${label}.`;
  }
  return "";
}

/** BaseArrowCta renders a plain button, so native validation is triggered
 *  through requestSubmit instead of a type="submit" click */
function handleBookClick() {
  validationError.value = findSlotProblem();
  if (!validationError.value) {
    formRef.value?.requestSubmit();
  }
}

function submitForm() {
  // Enter in a text field submits without the button's check
  validationError.value = findSlotProblem();
  if (props.submitting || validationError.value) return;

  emit("submit", {
    ...form,
    slots: form.slots.map(({ date, startTime, endTime, guests }) => ({
      date,
      startTime,
      endTime,
      guests,
    })),
  });
}
</script>

<style scoped src="~/assets/css/reservation-form.css"></style>

<!-- This design's roomier 52px fields; the table booking modal keeps its own -->
<style scoped>
/* The date blocks repeat, so show that the column scrolls */
.event-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgb(167 91 39 / 0.35) transparent;
  overscroll-behavior: contain;
}

.event-form .form-label {
  @apply mb-1.5 leading-5;
}

.event-form input.form-input {
  @apply h-12;
}

.event-form :deep([aria-haspopup="listbox"]) {
  height: 3rem;
}

.event-form .compact-picker :deep(.picker-trigger) {
  height: 3rem;
  padding-inline: 1rem;
  font-size: 1rem;
}
</style>
