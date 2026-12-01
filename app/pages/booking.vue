<template>
  <div v-if="room">
    <BookingTopBar
      :check-in="checkIn"
      :check-out="checkOut"
      :total-price="price.totalPrice"
    />

    <BaseSection container-size="xl" tone="paper" spacing="md" class="!pt-10 sm:!pt-12">
      <h1 class="font-display text-[1.75rem] font-semibold leading-9 text-[#0F0F10] md:text-4xl md:leading-[2.875rem] lg:text-[2.75rem] lg:leading-[3.375rem]">
        Complete Your Booking
      </h1>

      <form
        class="mt-10 lg:grid lg:grid-cols-[1fr_36rem] lg:items-start lg:gap-8"
        @submit.prevent="handleSubmit"
      >
        <div class="flex flex-col gap-8">
          <BookingGuestForm />
          <BookingPaymentMethod v-model="paymentMethod" />
          <BookingRoomRequests v-model:requested="requestedExtras" />
          <BookingPolicies
            :room="room"
            :check-in="checkIn"
            :payment-method="paymentMethod"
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
            :room-subtotal="price.roomSubtotal"
            :total-price="price.totalPrice"
            :requested-extras="requestedExtras"
          />
        </div>
      </form>
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
import type { BookingConfirmation, BookingRoomRequests, BookingSearchQuery } from "~/types/booking";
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
const price = computed(() =>
  calculateBookingPrice(room.value?.nightlyRateUsd ?? 0, nights.value, roomsCount.value),
);
const requestedExtras = ref<string[]>([]);

const confirmation = useState<BookingConfirmation | null>(
  "booking-confirmation",
  () => null,
);

const paymentMethod = ref<'pay_now' | 'pay_at_property'>('pay_now');

function handleSubmit(event: Event) {
  if (!room.value) return;

  // Payment gateway + PMS integration land here. Until then, a valid native
  // submit (the browser only fires this once every `required` field passes)
  // hands the details straight to the confirmation page.
  const formData = new FormData(event.target as HTMLFormElement);
  const readField = (name: string) => String(formData.get(name) ?? "").trim();

  confirmation.value = {
    reservationNumber: `QH-${todayIsoDate().replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`,
    roomId: room.value.id,
    guest: {
      firstName: readField("firstName"),
      lastName: readField("lastName"),
      email: readField("email"),
      phoneCountryCode: readField("phoneCountryCode"),
      phone: readField("phone"),
      country: readField("country"),
      note: readField("note"),
    },
    paymentMethod: readField("paymentMethod") as BookingConfirmation["paymentMethod"],
    roomRequests: {
      smokingPreference: readField("smokingPreference") as BookingRoomRequests["smokingPreference"],
      additionalRequests: formData
        .getAll("additionalRequests")
        .map((value) => String(value)),
      earlyCheckInTime: readField("earlyCheckInTime"),
      specialRequest: readField("specialRequest"),
    },
    checkIn: checkIn.value,
    checkOut: checkOut.value,
    roomsCount: roomsCount.value,
    guestsCount: guestsCount.value,
    ...price.value,
    confirmedAt: new Date().toISOString(),
  };

  navigateTo("/booking-confirmed");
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
