<template>
  <div>
    <BookingConfirmedBanner
      :guest-first-name="guestFirstName"
      :guest-email="guest.email"
      :reservation-number="reservationNumber"
    />

    <BaseSection v-if="room" container-size="xl" tone="paper" spacing="md">
      <div class="lg:grid lg:grid-cols-[1fr_26rem] lg:items-start lg:gap-8">
        <BookingConfirmationDetails
          :room="room"
          :guest="guest"
          :check-in="checkIn"
          :check-out="checkOut"
          :nights="nights"
          :guests-count="guestsCount"
          :room-subtotal="roomSubtotal"
          :total-price="totalPrice"
          :payment-method="paymentMethod"
          :room-requests="roomRequests"
          :charges="charges"
          :flight="flight"
        />

        <div class="mt-8 lg:mt-0">
          <BookingConfirmationCard
            :room="room"
            :reservation-number="reservationNumber"
            :check-in="checkIn"
            :check-out="checkOut"
            :nights="nights"
            :rooms-count="roomsCount"
            :guests-count="guestsCount"
            :room-subtotal="roomSubtotal"
            :total-price="totalPrice"
            :charges="charges"
            :requested-extras="roomRequests.additionalRequests"
            :total-label="paymentMethod === 'pay_now' ? 'Total Paid' : 'Total Due'"
          />
        </div>
      </div>
    </BaseSection>
    <BaseSection v-else container-size="xl" tone="paper" spacing="md">
      <BaseEmptyState description="The room details for this booking are not available right now.">
        <BaseArrowCta to="/rooms" variant="gold">
          View Rooms
        </BaseArrowCta>
      </BaseEmptyState>
    </BaseSection>

    <BaseSection container-size="xl" tone="paper" spacing="md" class="!pt-[60px] sm:!pt-8">
      <BookingWhatsNext />
      <div class="grid gap-4 lg:grid-cols-2 lg:items-start mt-4">
        <BookingTimeline
          :confirmed-at-label="confirmedAtLabel"
          :check-in="checkIn"
          :check-out="checkOut"
          check-in-time="2:00 PM"
          check-out-time="12:00 PM"
        />
        <BookingHelpfulActions
          :reservation-number="reservationNumber"
          :room-name="room?.name ?? ''"
          :check-in="checkIn"
          :check-out="checkOut"
        />
      </div>
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
import type {
  BookingConfirmation,
  BookingRoomRequests,
  GuestDetails,
} from "~/types/booking";

useHead({
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
useSeoMetaData({
  title: "Booking Confirmed",
  description: "Your reservation at Q Hotel Dhaka is confirmed.",
  path: "/booking-confirmed",
});

const rooms = await useRoomTypes();
const confirmation = useState<BookingConfirmation | null>(
  "booking-confirmation",
  () => null,
);

// A guest who lands here without completing checkout (a shared link, a
// direct visit) still sees a coherent page — same fallback philosophy as
// the /booking page's own room-query fallback
const FALLBACK_GUEST: GuestDetails = {
  firstName: "Guest",
  lastName: "",
  email: "guest@example.com",
  phoneCountryCode: "+880",
  phone: "",
  country: "Bangladesh",
  note: "",
};

const DEFAULT_ROOM_REQUESTS: BookingRoomRequests = {
  smokingPreference: "non_smoking",
  additionalRequests: [],
  earlyCheckInTime: "",
  specialRequest: "",
};

const fallbackCheckIn = todayIsoDate();
const fallbackReservationNumber = `QH-${fallbackCheckIn.replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;

const room = computed(
  () =>
    rooms.value.find((candidate) => candidate.id === confirmation.value?.roomId) ??
    rooms.value[0],
);
const guest = computed(() => confirmation.value?.guest ?? FALLBACK_GUEST);
const guestFirstName = computed(() => guest.value.firstName || "Guest");
const reservationNumber = computed(
  () => confirmation.value?.reservationNumber ?? fallbackReservationNumber,
);
const checkIn = computed(() => confirmation.value?.checkIn ?? fallbackCheckIn);
const checkOut = computed(
  () => confirmation.value?.checkOut ?? addDaysIso(fallbackCheckIn, 1),
);
const nights = computed(() =>
  Math.max(1, nightsBetween(checkIn.value, checkOut.value)),
);
const roomsCount = computed(() => confirmation.value?.roomsCount ?? 1);
const guestsCount = computed(() => confirmation.value?.guestsCount ?? 2);
const fallbackPrice = computed(() =>
  calculateBookingPrice(room.value?.nightlyRate ?? 0, nights.value, roomsCount.value),
);
const roomSubtotal = computed(
  () => confirmation.value?.roomSubtotal ?? fallbackPrice.value.roomSubtotal,
);
const totalPrice = computed(
  () => confirmation.value?.totalPrice ?? fallbackPrice.value.totalPrice,
);
// The amounts are in the currency the booking was made in, whatever the
// switcher says afterwards
const pinnedCurrency = useState<string | null>("currency-pinned", () => null);
watchEffect(() => {
  pinnedCurrency.value = confirmation.value?.currency ?? null;
});
onBeforeUnmount(() => {
  pinnedCurrency.value = null;
});

const charges = computed(() => confirmation.value?.charges);
const flight = computed(() => confirmation.value?.flight);
const paymentMethod = computed(
  () => confirmation.value?.paymentMethod ?? "pay_now",
);
const roomRequests = computed(
  () => confirmation.value?.roomRequests ?? DEFAULT_ROOM_REQUESTS,
);

const confirmedAtLabel = computed(() => {
  const confirmedAt = confirmation.value?.confirmedAt
    ? new Date(confirmation.value.confirmedAt)
    : new Date();
  const datePart = confirmedAt.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
  const timePart = confirmedAt.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${datePart} • ${timePart}`;
});
</script>
