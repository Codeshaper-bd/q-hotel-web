<template>
  <!--
    Room Requests and Accessibility card: a chevron-toggle heading over the
    smoking preference radios, additional request checklist (with conditional
    early check-in time), and optional special request. Opens open — the
    guest can collapse it if not needed.
  -->
  <div class="bg-white p-7 pb-2 sm:p-10 sm:pb-2">
    <BookingPolicyItem v-model="open" title="Room Requests and Accessibility">
      <div>
        <h3 class="font-display text-xl font-semibold text-ink">
          Smoking Preference
          <svg
            class="ml-2 inline-block h-5 w-5 text-[#A75B27]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8h.01" />
            <path d="M12 12v4" />
          </svg>
        </h3>

        <div
          class="mt-4 flex items-start gap-3 border-b-2 border-[#EED4A3] bg-[#F9F0DB] p-4 sm:p-5"
        >
          <svg
            class="h-6 w-6 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <rect width="24" height="24" rx="12" fill="#23272E" />
            <path
              d="M14.9167 12H6.75008C6.59537 12 6.447 12.0615 6.3376 12.1709C6.22821 12.2803 6.16675 12.4286 6.16675 12.5833V13.75C6.16675 13.9047 6.22821 14.0531 6.3376 14.1625C6.447 14.2719 6.59537 14.3333 6.75008 14.3333H14.9167"
              stroke="white"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M15.4999 9.66667C15.4999 8.20833 14.3333 8.20833 14.3333 6.75"
              stroke="white"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M17.25 14.3333C17.4047 14.3333 17.5531 14.2719 17.6625 14.1625C17.7719 14.0531 17.8333 13.9047 17.8333 13.75V12.5833C17.8333 12.4286 17.7719 12.2803 17.6625 12.1709C17.5531 12.0615 17.4047 12 17.25 12"
              stroke="white"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M17.8334 9.66667C17.8334 8.20833 16.6667 8.20833 16.6667 6.75"
              stroke="white"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M9.08325 12V14.3333"
              stroke="white"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <p class="text-sm leading-5 text-[#505155]">
            Smoking Rooms Available Upon Advance Request, Subject To
            Availability.
          </p>
        </div>

        <fieldset class="mt-5">
          <legend class="sr-only">Smoking preference</legend>
          <div class="flex flex-col gap-3">
            <label class="flex cursor-pointer items-start gap-3">
              <input
                v-model="form.smokingPreference"
                class="sr-only"
                type="radio"
                name="smokingPreference"
                value="non_smoking"
              />
              <span
                class="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-fast"
                :class="
                  form.smokingPreference === 'non_smoking'
                    ? 'border-[#A75B27]'
                    : 'border-ink/30'
                "
              >
                <span
                  class="size-2 rounded-full transition-colors duration-fast"
                  :class="
                    form.smokingPreference === 'non_smoking'
                      ? 'bg-[#A75B27]'
                      : 'bg-transparent'
                  "
                />
              </span>
              <span
                :class="
                  form.smokingPreference === 'non_smoking'
                    ? 'text-[#A75B27]'
                    : 'text-[#505155]'
                "
                class="text-base font-medium"
              >
                Non-Smoking Room
                <span>(Default)</span>
              </span>
            </label>
            <label class="flex cursor-pointer items-start gap-3">
              <input
                v-model="form.smokingPreference"
                class="sr-only"
                type="radio"
                name="smokingPreference"
                value="smoking"
              />
              <span
                class="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-fast"
                :class="
                  form.smokingPreference === 'smoking'
                    ? 'border-[#A75B27]'
                    : 'border-ink/30'
                "
              >
                <span
                  class="size-2 rounded-full transition-colors duration-fast"
                  :class="
                    form.smokingPreference === 'smoking'
                      ? 'bg-[#A75B27]'
                      : 'bg-transparent'
                  "
                />
              </span>
              <span
                :class="
                  form.smokingPreference === 'smoking'
                    ? 'text-[#A75B27]'
                    : 'text-[#505155]'
                "
                class="text-base font-medium"
              >
                Smoking Room
                <span>(Upon Advanced Request)</span>
              </span>
            </label>
          </div>
        </fieldset>
      </div>

      <div class="border-t border-line pt-8">
        <h3 class="font-display text-2xl font-semibold text-[#0F0F10]">
          Additional Room Request
        </h3>
        <p class="mt-2 text-sm text-[#505155]">
          Select any additional items you would like us to arrange
        </p>

        <!-- The extras the hotel offers (booking API), chosen for each booked room -->
        <div
          v-for="(_, roomIndex) in roomsCount"
          :key="roomIndex"
          class="mt-4"
        >
          <h4 v-if="roomsCount > 1" class="mt-2 text-base font-semibold uppercase tracking-[0.06em] text-[#373737]">
            Room {{ roomIndex + 1 }}
          </h4>
          <div class="grid gap-x-8 sm:grid-cols-2">
          <label
            v-for="extra in extras"
            :key="extra.id"
            class="flex cursor-pointer items-start gap-3 border-b border-line py-5 sm:pr-4"
          >
            <input
              v-model="extrasByRoom[roomIndex]"
              class="sr-only"
              type="checkbox"
              :value="extra.id"
            />
            <span
              class="flex size-5 shrink-0 items-center justify-center border transition-colors duration-fast"
              :class="
                isExtraPicked(roomIndex, extra.id)
                  ? 'border-[#A75B27]'
                  : 'border-ink/30'
              "
            >
              <svg
                v-if="isExtraPicked(roomIndex, extra.id)"
                class="size-3 text-[#A75B27]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </span>
            <span class="min-w-0">
              <span
                class="block text-base font-medium transition-colors duration-fast"
                :class="
                  isExtraPicked(roomIndex, extra.id) ? 'text-[#A75B27]' : 'text-ink'
                "
                >{{ extra.name }}</span
              >
              <span v-if="extra.description" class="mt-0.5 block text-sm text-[#505155]">
                {{ extra.description }}
              </span>
              <span class="mt-0.5 block text-sm text-copper">
                {{ extra.pricing === "free" ? "Free of charge" : "Fees may apply" }}
              </span>
            </span>
          </label>

          </div>
        </div>

        <!-- Full-width rule above the two fixed options (early check in, accessible room),
             apart from the hotel's extras above -->
        <div class="-mt-px grid gap-x-8 border-t border-line sm:grid-cols-2">
          <label
            class="flex cursor-pointer items-start gap-3 border-b border-line py-5 sm:pr-4"
          >
            <input
              v-model="form.additionalRequests"
              class="sr-only"
              type="checkbox"
              name="additionalRequests"
              value="early_check_in"
            />
            <span
              class="flex size-5 shrink-0 items-center justify-center border transition-colors duration-fast"
              :class="
                isRequested('early_check_in')
                  ? 'border-[#A75B27]'
                  : 'border-ink/30'
              "
            >
              <svg
                v-if="isRequested('early_check_in')"
                class="size-3 text-[#A75B27]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </span>
            <span class="min-w-0">
              <span
                class="block text-base font-medium transition-colors duration-fast"
                :class="
                  isRequested('early_check_in') ? 'text-[#A75B27]' : 'text-ink'
                "
                >Early Check In</span
              >
              <span class="mt-0.5 block text-sm text-[#505155]">
                Request an early check in for your stay
              </span>
            </span>
          </label>

          <label
            class="flex cursor-pointer items-start gap-3 border-b border-line py-5 sm:pr-4"
          >
            <input
              v-model="form.additionalRequests"
              class="sr-only"
              type="checkbox"
              name="additionalRequests"
              value="accessible_room"
            />
            <span
              class="flex size-5 shrink-0 items-center justify-center border transition-colors duration-fast"
              :class="
                isRequested('accessible_room')
                  ? 'border-[#A75B27]'
                  : 'border-ink/30'
              "
            >
              <svg
                v-if="isRequested('accessible_room')"
                class="size-3 text-[#A75B27]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </span>
            <span class="min-w-0">
              <span
                class="block text-base font-medium transition-colors duration-fast"
                :class="
                  isRequested('accessible_room') ? 'text-[#A75B27]' : 'text-ink'
                "
                >Accessible Room Features</span
              >
              <span class="mt-0.5 block text-sm text-[#505155]">
                Room with accessible feature
              </span>
            </span>
          </label>
        </div>

        <div v-if="isRequested('early_check_in')" class="mt-6">
          <label :class="labelClass" for="early-check-in-time">
            Please enter your preferred check in time
            <span class="text-[#FF0000]">*</span>
          </label>
          <div class="w-full sm:w-[300px]">
            <BaseTimeField
              id="early-check-in-time"
              v-model="form.earlyCheckInTime"
              name="earlyCheckInTime"
              label="Preferred check in time"
              required
              :aria-describedby="earlyCheckInError ? 'early-check-in-error' : undefined"
              @invalid="earlyCheckInError = 'Please select your preferred check in time.'"
            />
          </div>
          <p
            v-if="earlyCheckInError"
            id="early-check-in-error"
            role="alert"
            class="mt-2 text-sm font-medium text-[#B3261E]"
          >
            {{ earlyCheckInError }}
          </p>
        </div>
      </div>

      <div class="mt-6">
        <h3 class=" font-display text-2xl font-semibold text-[#0F0F10]">
          Special Request (Optional)
        </h3>
        <textarea
          id="special-request"
          v-model.trim="form.specialRequest"
          name="specialRequest"
          placeholder="Please let us know if you have any special request"
          class="mt-4 h-[110px] w-full resize-y border border-[#D9D9D9] bg-white px-4 py-3.5 text-base text-ink placeholder:text-[#A3A3A3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ocean"
        />
      </div>
    </BookingPolicyItem>
  </div>
</template>

<script setup lang="ts">
import type { BookingExtrasResponse } from "#shared/types/roomBooking";

const { data: extrasData } = useFetch<BookingExtrasResponse>("/api/booking-extras", {
  key: "booking-extras",
});
const extras = computed(() => extrasData.value?.extras ?? []);

const props = withDefaults(defineProps<{ roomsCount?: number }>(), {
  roomsCount: 1,
});

/** Extra ids ticked for each booked room, Room 1 first */
const extrasByRoom = defineModel<number[][]>("extrasByRoom", {
  default: () => [],
});
watchEffect(() => {
  while (extrasByRoom.value.length < props.roomsCount) extrasByRoom.value.push([]);
});
function isExtraPicked(roomIndex: number, extraId: number) {
  return extrasByRoom.value[roomIndex]?.includes(extraId) ?? false;
}

const open = ref(true);

const labelClass =
  "mb-2.5 block text-sm font-normal uppercase tracking-[0.06em] text-[#373737]";
const timeInputClass =
  "h-[50px] w-full border border-[#D9D9D9] bg-white px-4 text-base text-ink placeholder:text-[#A3A3A3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ocean";

// Controlled state (like BookingGuestForm): submitted with the parent form
// via the inputs' `name` attributes; no backend target exists yet.
const form = reactive({
  smokingPreference: "non_smoking",
  additionalRequests: [] as string[],
  earlyCheckInTime: "",
  specialRequest: "",
});

// Shown under the time field when the parent form is submitted without it;
// picking a time (or unticking early check-in) clears it
const earlyCheckInError = ref("");
watch(
  () => form.earlyCheckInTime,
  (time) => {
    if (time) earlyCheckInError.value = "";
  },
);

/** Ticked add-ons, mirrored to the summary card */
const requested = defineModel<string[]>("requested", { default: () => [] });
watch(
  () => [...form.additionalRequests],
  (values) => {
    requested.value = values;
  },
);

watch(
  () => form.additionalRequests.includes("early_check_in"),
  (isChecked) => {
    if (!isChecked) earlyCheckInError.value = "";
  },
);

function isRequested(value: string) {
  return form.additionalRequests.includes(value);
}
</script>
