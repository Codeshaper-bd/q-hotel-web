<template>
  <!--
    Restaurant table reservation modal. Built on BaseModal (native <dialog>
    shell: focus trap, inert background, Esc-to-close, focus restore, Lenis
    frozen and page locked while open).

    Two-panel editorial layout: a warm ivory information panel (eyebrow, serif
    heading, phone callout, restaurant photograph) beside the white reservation
    form. From lg the fields share rows so a booking fits without scrolling;
    only very short windows scroll the form column. On smaller screens the
    whole panel scrolls as one column.
  -->
  <BaseModal
    v-model="open"
    labelled-by="reservation-dialog-title"
    close-label="Close reservation dialog"
    @close="emit('close')"
  >
    <div
      data-lenis-prevent-wheel
      class="grid max-h-[90dvh] w-full overflow-y-auto bg-white lg:max-h-[94dvh] lg:min-h-[min(640px,94dvh)] lg:grid-cols-[300px_1fr] lg:grid-rows-[minmax(0,1fr)] lg:overflow-hidden xl:grid-cols-[420px_1fr]"
    >
        <!-- ========================= -->
        <!-- LEFT INFORMATION PANEL -->
        <!-- ========================= -->
        <aside class="relative flex flex-col overflow-hidden bg-[#F7F0E1]">
          <div
            class="relative z-10 px-6 pb-6 pt-8 sm:px-8 sm:pt-10 lg:px-7 lg:pb-5 lg:pt-8 xl:px-9"
          >
            <div class="mb-6">
              <p
                class="text-[11px] font-medium uppercase text-[#C9752D] sm:text-sm"
              >
                Reserve your table
              </p>

              <span class="mt-2.5 block h-[2px] w-[94px] bg-[#C9752D]" />
            </div>

            <h2
              id="reservation-dialog-title"
              class="text-[24px] font-semibold text-[#0F0F10] sm:text-[36px]"
            >
              Reserve Table At
              {{ restaurantName }}
            </h2>

            <p class="mt-5 text-[13px] text-[#373737] font-medium sm:text-base">
              Fill in the details below, and we'll prepare everything for your
              memorable dining experience.
            </p>

            <a
              v-if="phoneNumber"
              :href="`tel:${phoneNumber.replace(/[^+\d]/g, '')}`"
              class="group mt-6 flex items-center gap-3 border border-[#C9752D] px-3 py-4 xl:gap-4 xl:px-4 transition-colors duration-200 hover:bg-[#C87532]/5"
            >
              <span
                class="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#C9752D] text-[#8F623A] sm:size-9"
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
                <span
                  class="block text-[13px] font-medium text-[#0F0F10] sm:text-base"
                >
                  Prefer To Reserve By Phone?
                </span>

                <span
                  class="mt-1 block text-[13px] text-[#0F0F10] sm:text-base"
                >
                  Call us at
                  <strong class="whitespace-nowrap text-[#A75B27]">
                    {{ phoneNumber }}
                  </strong>
                </span>
              </span>
            </a>
          </div>

          <div
            class="relative mt-auto hidden h-[320px] overflow-hidden lg:block lg:h-auto lg:flex-1"
          >
            <BaseImage
              :src="details?.images[0]?.src ?? ''"
              :alt="`${restaurantName} interior`"
              :width="1200"
              :height="800"
              sizes="xs:100vw sm:100vw lg:500px"
              class="absolute inset-0"
            />

            <div
              class="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#F7F0E1] to-transparent"
              aria-hidden="true"
            />
          </div>
        </aside>

        <!-- ========================= -->
        <!-- RIGHT RESERVATION FORM -->
        <!-- ========================= -->
        <section
          class="form-column flex flex-col bg-white px-5 py-6 sm:px-7 sm:py-7 lg:min-h-0 lg:overflow-y-auto lg:px-8 lg:pb-6 lg:pt-16"
        >
          <form
            ref="formRef"
            class="flex flex-col"
            :aria-busy="submitting"
            @submit.prevent="submitForm"
          >
            <div class="space-y-3.5">
              <div class="grid grid-cols-2 gap-3 lg:grid-cols-[1.35fr_1fr_1fr_0.7fr]">
                <div>
                  <label for="reservation-date" class="form-label">
                    Date
                  </label>

                  <BaseDatePicker
                    id="reservation-date"
                    v-model="form.date"
                    :max="latestDate"
                    placeholder="Select date"
                    class="compact-picker"
                  />
                  <p v-if="fieldErrors.date" role="alert" class="form-error">{{ fieldErrors.date }}</p>
                </div>

                <div class="lg:order-1">
                  <label for="reservation-guests" class="form-label">
                    Guests
                  </label>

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
                    class="form-input"
                  />
                  <p v-if="fieldErrors.guests" role="alert" class="form-error">{{ fieldErrors.guests }}</p>
                </div>

                <div>
                  <label for="reservation-start" class="form-label">
                    Start Time
                  </label>

                  <BaseTimePicker
                    id="reservation-start"
                    v-model="form.startTime"
                    :start="startRange.first"
                    :end="startRange.last"
                    placeholder="Select time"
                    class="compact-picker"
                  />
                  <p v-if="fieldErrors.startTime" role="alert" class="form-error">{{ fieldErrors.startTime }}</p>
                </div>

                <div>
                  <label for="reservation-end" class="form-label">
                    End Time
                  </label>

                  <BaseTimePicker
                    id="reservation-end"
                    v-model="form.endTime"
                    :start="endRange.first"
                    :end="endRange.last"
                    placeholder="Select time"
                    class="compact-picker"
                  />
                  <p v-if="fieldErrors.endTime" role="alert" class="form-error">{{ fieldErrors.endTime }}</p>
                </div>
              </div>

              <p v-if="details?.openingHours" class="text-sm text-[#505155]">
                Open {{ details.openingHours }}. A table can be held for 30 minutes to 4 hours.
              </p>

              <div class="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label for="reservation-name" class="form-label">
                    Name
                  </label>

                  <input
                    id="reservation-name"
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
                  <label for="reservation-phone" class="form-label">
                    Phone Number
                  </label>

                  <input
                    id="reservation-phone"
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

                <div class="sm:col-span-2 lg:col-span-1">
                  <label for="reservation-email" class="form-label">
                    Email Address
                  </label>

                  <input
                    id="reservation-email"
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
              </div>

              <div>
                <label for="reservation-request" class="form-label">
                  Special Request (Optional)
                </label>

                <textarea
                  id="reservation-request"
                  v-model.trim="form.note"
                  name="note"
                  rows="2"
                  maxlength="1000"
                  placeholder="Add special request"
                  class="form-input !h-[72px] resize-none py-2.5"
                />
                <p v-if="fieldErrors.note" role="alert" class="form-error">{{ fieldErrors.note }}</p>
              </div>

              <div class="flex items-start gap-2">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  class="mt-0.5"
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

                <p class="text-sm leading-5 text-[#505155]">
                  <span class="font-medium text-black">Please note:</span>
                  Your reservation is not confirmed until you receive a
                  confirmation email or phone call from our team. Your details
                  are used only for this request.
                </p>
              </div>

              <p v-if="validationError || errorMessage" role="alert" class="form-error">
                {{ validationError || errorMessage }}
              </p>
            </div>

            <div class="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4">
              <BaseArrowCta
                variant="gold"
                label-class="flex-1 justify-center"
                class="w-full"
                :disabled="submitting"
                @click="handleBookClick"
              >
                {{ submitting ? "Booking…" : "Book A Table" }}
              </BaseArrowCta>

              <BaseArrowCta
                variant="ghost"
                label-class="flex-1 justify-center"
                class="w-full"
                :disabled="submitting"
                @click="open = false"
              >
                Go Back
              </BaseArrowCta>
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
  () => Object.assign(form, createForm()),
);

const formRef = ref<HTMLFormElement | null>(null);

/** Custom pickers are buttons, so native required validation no longer
 *  applies; the missing-field message is surfaced inline instead */
const validationError = ref("");

watch(open, (isOpen) => {
  if (isOpen) validationError.value = "";
});

function findTimeProblem(): string {
  if (!form.date) return "Please choose a date for your reservation.";
  if (!form.startTime) return "Please choose a start time.";
  if (!form.endTime) return "Please choose an end time.";
  return "";
}

/** BaseArrowCta renders a plain button, so native validation is triggered
 *  through requestSubmit instead of a type="submit" click */
function handleBookClick() {
  validationError.value = findTimeProblem();
  if (!validationError.value) {
    formRef.value?.requestSubmit();
  }
}

function submitForm() {
  // Enter in a text field submits without the button's check
  validationError.value = findTimeProblem();
  if (props.submitting || validationError.value || !details.value) return;

  emit("submit", { restaurantId: details.value.id, ...form });
}
</script>

<style scoped src="~/assets/css/reservation-form.css"></style>
