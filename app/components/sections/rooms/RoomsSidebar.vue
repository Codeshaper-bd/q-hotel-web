<script setup lang="ts">
/** Shown only while the settings cannot be loaded */
const FALLBACK_CONTACT = {
  phonePrimary: "+88-01713377700",
  email: "info@qhl.com.bd",
  directionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=Plot+C-11,+Block+A,+Sector+1,+Purbachal+Road,+Dhaka+1229",
};

const settings = useSiteSettings();
/** The admin's details; a row is hidden when its value is not set */
const contact = computed(() => settings.value?.contact ?? FALLBACK_CONTACT);
</script>

<template>
  <!--
    Hotel policy and contact details. Below xl they are two cards above the
    room list (side by side from md); from xl they merge into one sidebar card.
    Plain white cards on the page's paper background — no photography-driven
    layout here, just reference information a guest checks while browsing.
  -->
  <aside
    class="grid gap-6 md:grid-cols-2 xl:block xl:bg-white xl:p-5"
    aria-label="Hotel information"
  >
    <div class="bg-white p-5 xl:bg-transparent xl:p-0">
      <h3 class="font-display text-xl lg:text-[22px] desktop:text-[28px] font-semibold text-[#0F0F10]">
        Hotel Information
      </h3>
      <div class="h-px bg-[#0F0F10] mt-0.5 w-[110px] mb-7"></div>
      <ul class="mt-4 space-y-3 text-base text-ink/75">
        <li class="flex items-center gap-2.5">
          <CheckInClock />

          <span>Check-in: 2:00 pm</span>
        </li>
        <li class="flex items-center gap-2.5">
          <CheckOutClock />

          <span>Check-out: 12:00 pm</span>
        </li>
        <li class="flex items-center gap-2.5">
          <EighteenPlus />

          <span>Minimum age to Check In: 18</span>
        </li>
        <li class="flex items-center gap-2.5">
          <NoPets />

          <span>Pets are not allowed.</span>
        </li>
        <li class="flex items-center gap-2.5">
          <ParkingSign />

          <span>Complimentary On-Site Parking</span>
        </li>
        <li class="flex items-center gap-2.5">
          <IdCard />

          <span>Valid identification required at check-in</span>
        </li>
      </ul>
    </div>

    <div class="bg-white p-5 xl:bg-transparent xl:p-0">
      <div class="my-6 hidden h-px bg-[#50515526] xl:block"></div>

      <h3 class="font-display text-xl lg:text-[22px] desktop:text-[28px] font-semibold text-[#0F0F10]">
        Contact Information
      </h3>
      <div class="h-px bg-[#0F0F10] mt-0.5 w-[110px] mb-8"></div>
      <ul class="mt-5 space-y-3 text-base text-[#373737]">
        <li v-if="contact.phonePrimary" class="flex items-center gap-2.5">
          <Phone />

          <a class="transition-colors duration-fast hover:text-copper" :href="`tel:${contact.phonePrimary.replace(/[^+\d]/g, '')}`">{{ contact.phonePrimary }}</a>
        </li>
        <li v-if="contact.email" class="flex items-center gap-2.5">
          <Mail />

          <a class="transition-colors duration-fast hover:text-copper" :href="`mailto:${contact.email}`">{{ contact.email }}</a>
        </li>
        <li v-if="contact.directionsUrl" class="flex items-center gap-2.5">
          <MapPin />

          <a class="transition-colors duration-fast hover:text-copper" :href="contact.directionsUrl" target="_blank"
            rel="noopener noreferrer">Visit Map</a>
        </li>
      </ul>
    </div>

  </aside>
</template>
