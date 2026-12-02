<template>
  <div v-if="room">
    <BookingTopBar
      :check-in="checkIn"
      :check-out="checkOut"
      :total-price="totalPrice"
      :seconds-left="booking.secondsLeft.value"
      :is-held="booking.holdStatus.value === 'held'"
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
        :inert="isStayLost"
        :class="{ 'opacity-50': isStayLost }"
        class="mt-10 lg:grid lg:grid-cols-[1fr_36rem] lg:items-start lg:gap-8"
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

        <!-- Sticky from lg, with its own scroll: wheeling over the summary reads
             the summary and leaves the form where it is -->
        <div
          class="booking-sidebar mt-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-copper lg:sticky lg:top-28 lg:mt-0 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto lg:overscroll-contain"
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
import type { BookingConfirmation, BookingRoomRequests, BookingSearchQuery } from "~/types/booking";
import type { CountriesResponse } from "#shared/types/contact";
import type { BookingExtrasResponse } from "#shared/types/roomBooking";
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

const { data: extrasData } = useFetch<BookingExtrasResponse>("/api/booking-extras", {
  key: "booking-extras",
});
const { data: countriesData } = useFetch<CountriesResponse>("/api/countries", {
  key: "countries",
});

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
  return [booking.submitMessage.value, ...other].filter(Boolean).join(" ");
});

const confirmation = useState<BookingConfirmation | null>(
  "booking-confirmation",
  () => null,
);

// Payment is at the property: staff confirm the request and contact the guest
const paymentMethod = ref<'pay_now' | 'pay_at_property'>('pay_at_property');

async function handleSubmit(event: Event) {
  if (!room.value || isSubmitDisabled.value) return;

  const formData = new FormData(event.target as HTMLFormElement);
  const readField = (name: string) => String(formData.get(name) ?? "").trim();

  // Early check-in and accessible room are booking-level; extras are per room
  const picked = formData.getAll("additionalRequests").map((value) => String(value));
  const wantsPickup = readField("airportPickupRequired") === "yes";
  const note = [readField("note"), readField("specialRequest")]
    .filter(Boolean)
    .join("\n\n");

  const created = await booking.submit({
    first_name: readField("firstName"),
    last_name: readField("lastName"),
    email: readField("email"),
    phone: `${readField("phoneCountryCode")} ${readField("phone").replace(/[().]/g, " ").replace(/\s+/g, " ").trim()}`.trim(),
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

  const extraNames = new Map(
    (extrasData.value?.extras ?? []).map((extra) => [String(extra.id), extra.name]),
  );
  const countryName =
    countriesData.value?.countries.find(
      (country) => String(country.id) === readField("country"),
    )?.name ?? "";

  confirmation.value = {
    reservationNumber: created.booking_code,
    roomId: room.value.id,
    guest: {
      firstName: created.guest.first_name,
      lastName: created.guest.last_name,
      email: created.guest.email,
      phoneCountryCode: readField("phoneCountryCode"),
      phone: readField("phone"),
      country: countryName,
      note: readField("note"),
    },
    paymentMethod: "pay_at_property",
    roomRequests: {
      smokingPreference: readField("smokingPreference") as BookingRoomRequests["smokingPreference"],
      additionalRequests: [
        ...picked,
        ...new Set(
          booking.extrasByRoom.value
            .slice(0, roomsCount.value)
            .flat()
            .map((id) => extraNames.get(String(id)) ?? String(id)),
        ),
      ],
      earlyCheckInTime: readField("earlyCheckInTime"),
      specialRequest: readField("specialRequest"),
    },
    checkIn: created.check_in,
    checkOut: created.check_out,
    roomsCount: roomsCount.value,
    guestsCount: guestsCount.value,
    roomSubtotal: created.bill.room_total.amount,
    taxes: created.bill.tax_total.amount,
    totalPrice: created.bill.total.amount,
    currency: created.bill.total.currency,
    charges: created.bill.taxes.map((tax) => ({
      label: tax.name,
      ratePercent: tax.rate,
      amount: tax.amount.amount,
    })),
    flight: wantsPickup
      ? {
          airline: readField("airline"),
          flightNumber: readField("flightNumber"),
          arrivalDate: readField("arrivalDate"),
          arrivalTime: readField("arrivalTime"),
        }
      : undefined,
    confirmedAt: created.created_at,
  };

  await navigateTo("/booking-confirmed");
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
