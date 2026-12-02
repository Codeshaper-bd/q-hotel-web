<template>
  <div>
    <PageBanner
      variant="compact"
      is-full-screen-on-phones
      :title="initialQuery ? 'Select Your Room' : 'Discover Your Perfect Stay'"
      :breadcrumb="[{ label: 'Home', to: '/' }, { label: 'Room List' }]"
      image="/images/hero/hero-bannar.png"
    >
      <template #console>
        <div class="max-w-[1316px] mx-auto">
          <HeroBookingSearch
            :key="route.fullPath"
            compact
            tone="light"
            :default-adults="1"
            :popover-direction="isPhone ? 'up' : undefined"
            :keep-below-header="isPhone"
            :submit-label="initialQuery ? 'Modify Search' : 'Search'"
            :initial-query="initialQuery"
            @search="handleSearch"
          />
        </div>
      </template>
    </PageBanner>
    <RoomsListing :rooms="rooms" />
    <FaqSection :faqs="faqs" :initial-open-index="1" />
    <div class="hidden desktop:block desktop:h-[30px]" aria-hidden="true"></div>
  </div>
</template>

<script setup lang="ts">
import type { BookingSearchQuery } from "~/types/booking";
import { parseBookingRouteQuery, toBookingRouteQuery } from "#imports";

useSeoMetaData({
  title: "Rooms & Suites",
  description:
    "Browse every room and suite at Q Hotel Dhaka — elegant accommodations with modern comforts, sophisticated interiors, and everything you need for a relaxing stay.",
  path: "/rooms",
});

const route = useRoute();

// The URL is the source of truth for the search: the list below follows it
const initialQuery = computed(
  () => parseBookingRouteQuery(route.query) ?? undefined,
);

const [rooms, faqs] = await Promise.all([
  useRoomTypes(initialQuery),
  useFaqGroup("rooms-suites"),
]);

/** Phones: booking panels open upward but never run under the header */
const isPhone = ref(false);
let wideQuery: MediaQueryList | undefined;
const syncPhone = () => {
  isPhone.value = !(wideQuery?.matches ?? true);
};
onMounted(() => {
  wideQuery = window.matchMedia("(min-width: 768px)");
  wideQuery.addEventListener("change", syncPhone);
  syncPhone();
});
onBeforeUnmount(() => {
  wideQuery?.removeEventListener("change", syncPhone);
});

function handleSearch(query: BookingSearchQuery) {
  useState<BookingSearchQuery | null>(
    "booking-search-draft",
    () => null,
  ).value = query;
  navigateTo(
    { path: "/rooms", query: toBookingRouteQuery(query) },
    { replace: true },
  );
}
</script>
