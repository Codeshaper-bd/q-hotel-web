<template>
  <!--
    Restaurant table reservation modal, built on BaseModal and laid out like the
    event reservation modal: an information panel with the restaurant's photo
    beside the form. The fields scroll above a fixed footer from lg; on smaller
    screens the whole panel scrolls and the footer sticks to its bottom.
  -->
  <BaseModal
    v-model="open"
    labelled-by="reservation-dialog-title"
    close-label="Close reservation dialog"
    max-width-class="max-w-[1232px]"
    is-wide-on-phones
    close-button-class="absolute right-4 top-4 z-20 flex size-8 items-center justify-center bg-[#F9F0DB]/70 text-[#0F0F10] transition-colors duration-200 hover:bg-[#F9F0DB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C87532] lg:right-6 lg:top-6"
    close-icon-class="size-5"
    @close="emit('close')"
  >
    <div
      data-lenis-prevent
      class="grid max-h-[90dvh] w-full max-sm:[scrollbar-width:none] overflow-y-auto bg-white lg:max-h-[94dvh] lg:grid-cols-[320px_1fr] lg:overflow-hidden xl:grid-cols-[460px_1fr]"
    >
      <!-- ========================= -->
      <!-- LEFT INFORMATION PANEL -->
      <!-- ========================= -->
      <!-- Figma: the venue photograph fills the whole panel; an ivory wash
           (97% at 38% height, clear by 58%) lets the text sit on it. Phones
           and tablets skip the photograph and keep the plain ivory panel. -->
      <aside class="relative flex flex-col overflow-hidden bg-[#F9F0DB]">
        <BaseImage
          :src="details?.images[0]?.src ?? ''"
          :alt="`${restaurantName} interior`"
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
              Reserve Your Table
            </p>

            <span class="mt-2.5 block h-px w-[83px] bg-[#A75B27]" />
          </div>

          <h2
            id="reservation-dialog-title"
            class="mt-4 sm:mt-6 font-display lg:max-w-[340px] text-[22px] font-semibold capitalize leading-tight text-[#0F0F10] sm:text-[32px] lg:text-[36px] lg:leading-[44px]"
          >
            Reserve Table At {{ restaurantName }}
          </h2>

          <p class="mt-3 sm:mt-5 text-sm lg:max-w-[333px] leading-6 text-[#373737] sm:text-base">
            Fill in the details below, and we'll prepare everything for your
            memorable dining experience.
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
                <g clip-path="url(#clip0_4701_4280)">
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
                  <clipPath id="clip0_4701_4280">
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

      <!-- RESERVATION FORM -->
      <section
        class="flex flex-col bg-white lg:h-[min(752px,94dvh)] lg:min-h-0 lg:overflow-hidden"
      >
        <form
          class="reservation-form flex flex-col lg:min-h-0 lg:flex-1"
          novalidate
          :aria-busy="submitting"
          @submit.prevent="submitForm"
        >
          <!-- Fields scroll on their own (lg), clear of the close button -->
          <div class="reservation-scroll px-5 pb-3 pt-6 sm:px-7 sm:pt-7 lg:mt-16 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:px-8 lg:pt-1 xl:pl-[60px]">
            <div class="grid gap-x-4 gap-y-5 sm:grid-cols-2">
              <div>
                <label for="reservation-date" class="form-label">Date<span class="text-[#FF0000]" aria-hidden="true"> *</span></label>
                <BaseDatePicker
                  id="reservation-date"
                  v-model="form.date"
                  :max="latestDate"
                  placeholder="Select date"
                  class="compact-picker"
                  :invalid="Boolean(errors.date)"
                  :described-by="errors.date ? 'reservation-date-error' : undefined"
                />
                <p v-if="errors.date" id="reservation-date-error" role="alert" class="form-error">{{ errors.date }}</p>
              </div>

              <div role="group" aria-labelledby="reservation-time">
                <p id="reservation-time" class="form-label">Time<span class="text-[#FF0000]" aria-hidden="true"> *</span></p>
                <div class="grid grid-cols-2 gap-2">
                    <div>
                      <label for="reservation-start" class="sr-only">Start time</label>
                      <BaseTimePicker
                        id="reservation-start"
                        v-model="form.startTime"
                        :start="startRange.first"
                        :end="startRange.last"
                        placeholder="Start"
                        class="compact-picker"
                        :invalid="Boolean(errors.startTime)"
                        :described-by="errors.startTime ? 'reservation-start-error' : undefined"
                      />
                      <p v-if="errors.startTime" id="reservation-start-error" role="alert" class="form-error">{{ errors.startTime }}</p>
                    </div>
                    <div>
                      <label for="reservation-end" class="sr-only">End time</label>
                      <BaseTimePicker
                        id="reservation-end"
                        v-model="form.endTime"
                        :start="endRange.first"
                        :end="endRange.last"
                        placeholder="End"
                        class="compact-picker"
                        :invalid="Boolean(errors.endTime)"
                        :described-by="errors.endTime ? 'reservation-end-error' : undefined"
                      />
                      <p v-if="errors.endTime" id="reservation-end-error" role="alert" class="form-error">{{ errors.endTime }}</p>
                    </div>
                </div>
              </div>

              <div class="sm:col-span-2">
                <label for="reservation-guests" class="form-label">Number of Guests<span class="text-[#FF0000]" aria-hidden="true"> *</span></label>
                <input
                  id="reservation-guests"
                  v-model.number="form.guests"
                  name="guests"
                  type="number"
                  inputmode="numeric"
                  min="1"
                  max="100"
                  step="1"
                  required
                  :aria-invalid="errors.guests ? 'true' : undefined"
                  :aria-describedby="errors.guests ? 'reservation-guests-error' : undefined"
                  class="form-input"
                />
                <p v-if="errors.guests" id="reservation-guests-error" role="alert" class="form-error">{{ errors.guests }}</p>
              </div>

              <div>
                <label for="reservation-name" class="form-label">Name<span class="text-[#FF0000]" aria-hidden="true"> *</span></label>
                <input
                  id="reservation-name"
                  v-model.trim="form.name"
                  name="name"
                  type="text"
                  maxlength="150"
                  autocomplete="name"
                  placeholder="Your name"
                  required
                  :aria-invalid="errors.name ? 'true' : undefined"
                  :aria-describedby="errors.name ? 'reservation-name-error' : undefined"
                  class="form-input"
                />
                <p v-if="errors.name" id="reservation-name-error" role="alert" class="form-error">{{ errors.name }}</p>
              </div>

              <div>
                <label for="reservation-phone" class="form-label">Phone Number<span class="text-[#FF0000]" aria-hidden="true"> *</span></label>
                <input
                  id="reservation-phone"
                  v-model.trim="form.phone"
                  name="phone"
                  type="tel"
                  maxlength="40"
                  autocomplete="tel"
                  placeholder="+880 1XXXXXXXXX"
                  required
                  :aria-invalid="errors.phone ? 'true' : undefined"
                  :aria-describedby="errors.phone ? 'reservation-phone-error' : undefined"
                  class="form-input"
                />
                <p v-if="errors.phone" id="reservation-phone-error" role="alert" class="form-error">{{ errors.phone }}</p>
              </div>

              <div class="sm:col-span-2">
                <label for="reservation-email" class="form-label">Email Address<span class="text-[#FF0000]" aria-hidden="true"> *</span></label>
                <input
                  id="reservation-email"
                  v-model.trim="form.email"
                  name="email"
                  type="email"
                  maxlength="190"
                  autocomplete="email"
                  placeholder="Someone@gmail.com"
                  required
                  :aria-invalid="errors.email ? 'true' : undefined"
                  :aria-describedby="errors.email ? 'reservation-email-error' : undefined"
                  class="form-input"
                />
                <p v-if="errors.email" id="reservation-email-error" role="alert" class="form-error">{{ errors.email }}</p>
              </div>

              <div class="sm:col-span-2">
                <label for="reservation-request" class="form-label">Special Request (Optional)</label>
                <textarea
                  id="reservation-request"
                  v-model.trim="form.note"
                  name="note"
                  maxlength="1000"
                  placeholder="Add special request"
                  :aria-invalid="errors.note ? 'true' : undefined"
                  :aria-describedby="errors.note ? 'reservation-note-error' : undefined"
                  class="form-input !h-[88px] resize-none py-3"
                />
                <p v-if="errors.note" id="reservation-note-error" role="alert" class="form-error">{{ errors.note }}</p>
              </div>
            </div>

            <div class="mt-5 flex items-start gap-2">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  class="mt-0.5 shrink-0"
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

                <p class="text-sm leading-6 text-[#505155]">
                  <span class="font-medium text-black">Please note:</span>
                  Your reservation is not confirmed until you receive a
                  confirmation email or phone call from our team.
                </p>
            </div>
          </div>

          <!-- The dialog's footer: below the scrolling fields from lg, pinned to
               the bottom of the scrolling panel on smaller screens. General
               submission errors sit with it so they are seen from anywhere in
               the form -->
          <div class="sticky bottom-0 z-20 shrink-0 bg-white px-5 py-3 sm:py-4 shadow-[0_-6px_14px_-8px_rgba(15,15,16,0.08)] sm:px-7 lg:static lg:px-8 xl:pl-[60px]">
            <p v-if="errorMessage" role="alert" class="form-error !mb-3 !mt-0">
              {{ errorMessage }}
            </p>
            <div class="grid grid-cols-2 gap-3 sm:gap-4">
            <BaseArrowCta
              variant="gold"
              label-class="flex-1 justify-center whitespace-nowrap !min-h-11 !px-2 !text-[13px] !font-medium sm:!min-h-12 sm:!px-6 sm:!text-sm"
              background-class="!bg-[#E9C588] group-hover:!bg-gold"
              class="w-full !gap-1 max-sm:[&_.arrow-cta-icon]:hidden"
              :disabled="submitting"
              @click="submitForm"
            >
              {{ submitting ? "Booking…" : "Book A Table" }}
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
import type { FieldErrors } from "#shared/types/form";
import type {
  Restaurant,
  RestaurantResponse,
  TableReservationRequest,
} from "#shared/types/restaurant";

const props = withDefaults(
  defineProps<{
    /** v-model: `true` opens the modal */
    modelValue: boolean;
    restaurant?: Restaurant;
    /** Parent-driven busy state: disables both actions while a booking is sent */
    submitting?: boolean;
    errorMessage?: string;
    fieldErrors?: FieldErrors;
    /** Changes after each accepted reservation, which clears the form */
    submissionCount?: number;
  }>(),
  {
    restaurant: undefined,
    submitting: false,
    errorMessage: "",
    fieldErrors: () => ({}),
    submissionCount: 0,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: boolean];
  submit: [request: TableReservationRequest];
  close: [];
}>();

/** Pass-through v-model so closing (Go Back / BaseModal close paths) syncs
 *  with the parent's bound state */
const open = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit("update:modelValue", value),
});

/** The restaurant, refreshed on each opening so its hours are current */
const details = useLatestDetails(
  () => props.restaurant,
  () => props.modelValue,
  async (restaurant) => {
    const response = await $fetch<RestaurantResponse>(
      `/api/restaurants/${encodeURIComponent(restaurant.slug)}`,
    );
    return response.restaurant;
  },
);

const restaurantName = computed(() => details.value?.name ?? "");
const settings = useSiteSettings();
const phoneNumber = computed(
  () => details.value?.phone ?? settings.value?.contact.phonePrimary ?? null,
);

/** The backend's limits on a reservation */
const SLOT_MINUTES = 30;
const MIN_STAY_MINUTES = 30;
const MAX_STAY_MINUTES = 240;
const MAX_DAYS_AHEAD = 90;
/** Offered when no usable hours are set, e.g. closing after midnight */
const DEFAULT_HOURS = { opens: 6 * 60, closes: 23 * 60 + 30 };

const latestDate = addDaysIso(todayIsoDate(), MAX_DAYS_AHEAD);

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":");
  return Number(hours) * 60 + Number(minutes);
}

function toTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  return `${String(hours).padStart(2, "0")}:${String(totalMinutes % 60).padStart(2, "0")}`;
}

const hours = computed(() => {
  const { openingTime, closingTime } = details.value ?? {};
  if (!openingTime || !closingTime) return DEFAULT_HOURS;

  // Rounded up to the next slot, so no offered time is before opening
  const opens = Math.ceil(toMinutes(openingTime) / SLOT_MINUTES) * SLOT_MINUTES;
  const closes = toMinutes(closingTime);
  return closes - opens >= MIN_STAY_MINUTES ? { opens, closes } : DEFAULT_HOURS;
});

const form = reactive(createForm());

function createForm() {
  return {
    date: "",
    startTime: "",
    endTime: "",
    guests: 2,
    name: "",
    phone: "",
    email: "",
    note: "",
  };
}

/** Local messages from the last submit attempt, keyed by field */
const clientErrors = ref<FieldErrors>({});

/** Messages shown under the fields: client checks, then server replies */
const errors = computed<FieldErrors>(() => ({
  ...clientErrors.value,
  ...props.fieldErrors,
}));

/** Ids of the focusable controls, in the order messages are checked */
const FIELD_IDS: Record<string, string> = {
  date: "reservation-date",
  startTime: "reservation-start",
  endTime: "reservation-end",
  guests: "reservation-guests",
  name: "reservation-name",
  phone: "reservation-phone",
  email: "reservation-email",
  note: "reservation-request",
};

/** Checks every field at once, so one submit shows all messages together */
function validateForm(): FieldErrors {
  const found: FieldErrors = {};

  if (!form.date) found.date = "Please choose a date for your reservation.";
  if (!form.startTime) found.startTime = "Please choose a start time.";
  if (!form.endTime) found.endTime = "Please choose an end time.";
  if (!Number.isInteger(form.guests) || form.guests < 1 || form.guests > 100) {
    found.guests = "Please enter between 1 and 100 guests.";
  }
  if (!form.name) found.name = "Please enter your name.";
  if (!form.phone) found.phone = "Please enter your phone number.";
  if (!form.email) {
    found.email = "Please enter your email address.";
  } else if (!isEmailAddress(form.email)) {
    found.email = "Please enter a valid email address.";
  }

  return found;
}

/** Focuses the first field with a message, which also scrolls it into view */
function focusFirstError() {
  const firstField = Object.keys(clientErrors.value)[0];
  const targetId = firstField ? FIELD_IDS[firstField] : undefined;
  if (targetId) document.getElementById(targetId)?.focus();
}

const startRange = computed(() => ({
  first: toTime(hours.value.opens),
  last: toTime(hours.value.closes - MIN_STAY_MINUTES),
}));

const endRange = computed(() => {
  const start = form.startTime ? toMinutes(form.startTime) : hours.value.opens;
  return {
    first: toTime(start + MIN_STAY_MINUTES),
    last: toTime(
      form.startTime
        ? Math.min(hours.value.closes, start + MAX_STAY_MINUTES)
        : hours.value.closes,
    ),
  };
});

/** Drops chosen times the current hours or start time no longer allow */
watch([startRange, endRange], () => {
  const { first, last } = startRange.value;
  if (form.startTime && (form.startTime < first || form.startTime > last)) {
    form.startTime = "";
  }
  if (form.endTime && (form.endTime < endRange.value.first || form.endTime > endRange.value.last)) {
    form.endTime = "";
  }
});

watch(
  () => props.submissionCount,
  () => {
    Object.assign(form, createForm());
    clientErrors.value = {};
  },
);

/** Drops each field's message as soon as its value is fixed */
watch(
  form,
  () => {
    const shownFields = Object.keys(clientErrors.value);
    if (!shownFields.length) return;

    const remaining = validateForm();
    const next: FieldErrors = {};
    for (const field of shownFields) {
      if (remaining[field]) next[field] = remaining[field];
    }
    clientErrors.value = next;
  },
  { deep: true },
);

watch(open, (isOpen) => {
  if (isOpen) clientErrors.value = {};
});

function submitForm() {
  if (props.submitting) return;

  clientErrors.value = validateForm();
  if (Object.keys(clientErrors.value).length) {
    focusFirstError();
    return;
  }

  if (!details.value) return;
  emit("submit", { restaurantId: details.value.id, ...form });
}
</script>

<style scoped src="~/assets/css/reservation-form.css"></style>
