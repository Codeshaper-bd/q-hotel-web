<template>
  <div v-if="room">
    <BookingTopBar
      :check-in="checkIn"
      :check-out="checkOut"
      :nights="nights"
      :seconds-left="booking.secondsLeft.value"
      :is-held="booking.holdStatus.value === 'held'"
      @back="goBack"
    />

    <BaseSection container-size="xl" tone="paper" spacing="md" class="!pt-10 sm:!pt-12">
      <h1 class="font-display text-[1.75rem] font-semibold leading-9 text-[#0F0F10] md:text-4xl md:leading-[2.875rem] lg:text-[2.75rem] lg:leading-[3.375rem]">
        Complete Your Booking
      </h1>

      <!-- The rooms could not be held, or the hold ran out: nothing can be booked -->
      <div
        v-if="isStayLost"
        role="alert"
        class="mt-8 flex flex-col gap-4 border border-[#EED4A3] bg-[#FCF8F0] p-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <p class="text-base font-medium text-ink">{{ booking.holdMessage.value }}</p>
        <BaseArrowCta to="/rooms" variant="gold" @click="booking.release()">Search Again</BaseArrowCta>
      </div>

      <form
        novalidate
        :inert="isStayLost"
        :class="{ 'opacity-50': isStayLost }"
        class="mt-10 xl:grid xl:grid-cols-[1fr_36rem] xl:items-start xl:gap-8"
        @submit.prevent="handleSubmit"
      >
        <div class="flex flex-col gap-8">
          <BookingGuestForm :server-errors="booking.submitErrors.value" />
          <BookingPaymentMethod v-model="paymentMethod" />
          <BookingRoomRequests
            v-model:requested="requestedExtras"
            v-model:extras-by-room="booking.extrasByRoom.value"
            :rooms-count="roomsCount"
          />
          <BookingPolicies
            :room="room"
            :check-in="checkIn"
            :payment-method="paymentMethod"
            :is-submitting="booking.isSubmitting.value"
            :is-disabled="isSubmitDisabled"
            :submit-message="submitMessage"
          />
        </div>

        <!-- Sticky from xl, with its own scroll: wheeling over the summary reads
             the summary and leaves the form where it is -->
        <div
          class="booking-sidebar mt-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-copper xl:sticky xl:top-28 xl:mt-0 xl:max-h-[calc(100dvh-8rem)] xl:overflow-y-auto xl:overscroll-contain"
          role="region"
          aria-label="Booking summary"
          tabindex="0"
          data-lenis-prevent
        >
          <BookingSummaryCard
            :room="room"
            :check-in="checkIn"
            :check-out="checkOut"
            :nights="nights"
            :rooms-count="roomsCount"
            :guests-count="guestsCount"
            :room-subtotal="roomSubtotal"
            :total-price="totalPrice"
            :requested-extras="requestedExtras"
            :bill="booking.quote.value?.bill ?? null"
          />
        </div>
      </form>
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
import type { BookingSearchQuery } from "~/types/booking";
import { parseBookingRouteQuery } from "#imports";

// Checkout: never worth indexing, and query-param room variants would
// otherwise read as thin duplicate content
useHead({
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
useSeoMetaData({
  title: "Complete Your Booking",
  description:
    "Review your stay details and complete your reservation at Q Hotel Dhaka.",
  path: "/booking",
});

const route = useRoute();
const room = await useRoomType(String(route.query.room ?? ""));
// Never check out a different room than the one asked for
if (!room.value) {
  await navigateTo("/rooms", { replace: true });
}

const bookingDraft = useState<BookingSearchQuery | null>(
  "booking-search-draft",
  () => null,
);
// The URL wins (it survives a refresh or a shared link), then the search made
// earlier in this visit. A stay that has already started is ignored.
const stay = computed(() => {
  const search = parseBookingRouteQuery(route.query) ?? bookingDraft.value;
  const isUsable =
    !!search && search.checkIn >= todayIsoDate() && search.checkOut > search.checkIn;
  return isUsable ? search : null;
});
const checkIn = computed(() => stay.value?.checkIn ?? todayIsoDate());
const checkOut = computed(
  () => stay.value?.checkOut ?? addDaysIso(todayIsoDate(), 1),
);
const roomsCount = computed(() => stay.value?.rooms ?? 1);
const guestsCount = computed(
  () => (stay.value?.adults ?? 2) + (stay.value?.children ?? 0),
);

const nights = computed(() =>
  Math.max(1, nightsBetween(checkIn.value, checkOut.value)),
);
// Until the server's bill arrives, the room's own rate stands in
const price = computed(() =>
  calculateBookingPrice(room.value?.nightlyRate ?? 0, nights.value, roomsCount.value),
);
const requestedExtras = ref<string[]>([]);

// Rooms are held while the guest fills the form; the server prices the stay
const booking = useRoomBooking(
  room,
  computed(() => ({
    checkIn: checkIn.value,
    checkOut: checkOut.value,
    rooms: roomsCount.value,
    adults: stay.value?.adults ?? 2,
    children: stay.value?.children ?? 0,
  })),
);
const roomSubtotal = computed(
  () => booking.quote.value?.bill.room_total.amount ?? price.value.roomSubtotal,
);
const totalPrice = computed(
  () => booking.quote.value?.bill.total.amount ?? price.value.totalPrice,
);

const isStayLost = computed(() =>
  ["unavailable", "expired", "error"].includes(booking.holdStatus.value),
);
const isSubmitDisabled = computed(
  () =>
    booking.holdStatus.value !== "held" ||
    booking.quote.value?.available === false ||
    booking.isSubmitting.value,
);
// Fields the guest form shows its own message for
const FIELD_MESSAGE_KEYS = [
  "first_name", "last_name", "email", "phone", "country_id",
  "flight_airline", "flight_number", "flight_arrival_date", "flight_arrival_time",
];
const submitMessage = computed(() => {
  if (booking.holdStatus.value === "held" && booking.quote.value?.available === false) {
    return booking.quoteMessage.value;
  }
  // Anything the form has no field for (extras, early check-in time, …)
  const other = Object.entries(booking.submitErrors.value)
    .filter(([field]) => !FIELD_MESSAGE_KEYS.includes(field))
    .map(([, message]) => message);
  return [validationMessage.value, booking.submitMessage.value, ...other].filter(Boolean).join(" ");
});

// Payment is at the property: staff confirm the request and contact the guest
const paymentMethod = ref<'pay_now' | 'pay_at_property'>('pay_at_property');
const validationMessage = ref('');

// To the page the guest came from; a shared or typed link has none in this
// site, so it goes to the room list instead
const router = useRouter();
function goBack() {
  if (window.history.state?.back) router.back();
  else navigateTo("/rooms");
}

async function handleSubmit(event: Event) {
  if (!room.value || isSubmitDisabled.value) return;

  const form = event.currentTarget as HTMLFormElement;
  validationMessage.value = '';
  // Custom date/time controls cancel native invalid popups. Validate here so
  // those controls cannot silently prevent the submit handler from running.
  if (!form.checkValidity()) {
    // The early check-in time shows its own message under the field
    const invalidFields = Array.from(form.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input:invalid, select:invalid'));
    const summarizedFields = invalidFields.filter(field => field.name !== 'earlyCheckInTime');
    const names: Record<string, string> = {
      firstName: 'First name', lastName: 'Last name', email: 'Email address',
      phone: 'Phone number', country: 'Country / Region', airline: 'Airline',
      flightNumber: 'Flight number', arrivalDate: 'Arrival date',
      arrivalTime: 'Arrival time', earlyCheckInTime: 'Preferred check-in time',
    };
    if (summarizedFields.length) {
      validationMessage.value = `Please complete or correct: ${summarizedFields.map(field => names[field.name] ?? field.name).join(', ')}.`;
    }
    const first = invalidFields[0];
    const control = first?.getAttribute('aria-hidden') === 'true'
      ? first.parentElement?.querySelector<HTMLButtonElement>('button')
      : first;
    control?.focus();
    return;
  }
  const formData = new FormData(form);
  const readField = (name: string) => String(formData.get(name) ?? "").trim();

  // Early check-in and accessible room are booking-level; extras are per room
  const picked = formData.getAll("additionalRequests").map((value) => String(value));
  const wantsPickup = readField("airportPickupRequired") === "yes";
  const note = [readField("note"), readField("specialRequest")]
    .filter(Boolean)
    .join("\n\n");
  const phoneNumber = readField("phone").replace(/[().]/g, " ").replace(/\s+/g, " ").trim();
  const phone = phoneNumber
    ? `${readField("phoneCountryCode")} ${phoneNumber}`.trim()
    : undefined;

  const created = await booking.submit({
    first_name: readField("firstName"),
    last_name: readField("lastName"),
    email: readField("email"),
    ...(phone ? { phone } : {}),
    country_id: Number(readField("country")),
    smoking_preference: readField("smokingPreference") || "non_smoking",
    needs_accessible_room: picked.includes("accessible_room"),
    early_check_in_time: picked.includes("early_check_in")
      ? readField("earlyCheckInTime") || null
      : null,
    airport_pickup: wantsPickup,
    flight_airline: wantsPickup ? readField("airline") : null,
    flight_number: wantsPickup ? readField("flightNumber") : null,
    flight_arrival_date: wantsPickup ? readField("arrivalDate") : null,
    flight_arrival_time: wantsPickup ? readField("arrivalTime") : null,
    note: note || null,
  });
  if (!created) return;

  await navigateTo({
    path: "/booking-confirmed",
    query: {
      booking_code: created.booking_code,
      email: created.guest.email,
      currency: created.bill.total.currency,
    },
  });
}
</script>

<style scoped>
/* Scrolls without drawing a scrollbar */
.booking-sidebar {
  scrollbar-width: none;
}

.booking-sidebar::-webkit-scrollbar {
  display: none;
}
</style>
