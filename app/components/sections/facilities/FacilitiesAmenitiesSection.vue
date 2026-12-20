<script setup lang="ts">
import Car from "~/components/icons/Car.vue";
import Parking from "~/components/icons/Parking.vue";
import Dining from "~/components/icons/Dining.vue";
import SwimmingPool from "~/components/icons/SwimmingPool.vue";
import Wellness from "~/components/icons/Wellness.vue";
import Breakfast from "~/components/icons/Breakfast.vue";
import Wifi from "~/components/icons/Wifi.vue";
import Iptv from "~/components/icons/Iptv.vue";
import Security from "~/components/icons/Security.vue";
import BarCup from "~/components/icons/BarCup.vue";
import Laundry from "~/components/icons/Laundry.vue";
import Building from "~/components/icons/Building.vue";
import Housekeeping from "~/components/icons/Housekeeping.vue";
import ButlerService from "~/components/icons/ButlerService.vue";
import TeaCoffeMaker from "~/components/icons/TeaCoffeMaker.vue";
import RoomServiceIcon from "~/components/icons/RoomServiceIcon.vue";

interface Facility {
  title: string;
  description: string;
  image: string;
  icon?: Component;
}

const facilities: Facility[] = [
  {
    title: "Airport Transfers",
    description:
      "Travel comfortably with convenient airport transfers designed to make your journey smooth and hassle-free.",
    image: "/images/facilities/airport-shuttle.png",
    icon: Car,
  },
  {
    title: "Parking",
    description:
      "Enjoy complimentary on-site parking with a safe and convenient space for your vehicle throughout your stay.",
    image: "/images/facilities/parking.png",
    icon: Parking,
  },
  {
    title: "Dining",
    description:
      "Enjoy diverse dining experiences across two distinctive restaurants, offering delicious cuisine, elegant settings, and exceptional service.",
    image: "/images/facilities/dining.png",
    icon: Dining,
  },
  {
    title: "Swimming Pool",
    description:
      "Take a refreshing swim, unwind by the poolside, and enjoy a peaceful escape after a busy day of exploring or work.",
    image: "/images/facilities/swimming-pool.png",
    icon: SwimmingPool,
  },
  {
    title: "Gym & Wellness",
    description:
      "Take a refreshing swim, unwind by the poolside, and enjoy a peaceful escape after a busy day of exploring or work.",
    image: "/images/facilities/wellness.png",
    icon: Wellness,
  },
  {
    title: "Breakfast",
    description:
      "Start your morning with a fresh and delicious breakfast, featuring a variety of flavorful dishes and satisfying choices to energize your day.",
    image: "/images/facilities/breakfast.png",
    icon: Breakfast,
  },
  // {
  //   title: "Cafe Deli- Coffee Shop",
  //   description:
  //     "Enjoy freshly brewed coffee, fine teas, and delightful pastries in a cozy café setting perfect for relaxing moments.",
  //   image: "/images/facilities/coffe-shop.png",
  //   icon: TeaCoffeMaker,
  // },
  // {
  //   title: "All day dining, Buffet & Ala Carte",
  //   description:
  //     "Enjoy an all-day dining experience featuring international favorites, buffet selections, and expertly crafted à la carte dishes.",
  //   image: "/images/facilities/all-day-dining.png",
  //   icon: Dining,
  // },
  {
    title: "24hr Room Service",
    description:
      "Experience comfort and convenience with our 24-hour room service, ensuring your needs are taken care of anytime during your stay.",
    image: "/images/facilities/24hrs-room-service.png",
    icon: RoomServiceIcon,
  },
  {
    title: "Wi-Fi",
    description:
      "Stay seamlessly connected with fast, reliable high-speed internet available throughout the hotel, whether you’re working, streaming.",
    image: "/images/facilities/wifi.png",
    icon: Wifi,
  },
  {
    title: "Smart TV & Personal Assistance",
    description:
      "Access personalized hotel assistance and in-room entertainment through Smart TV, making your stay more convenient, connected, and enjoyable.",
    image: "/images/facilities/iptv.png",
    icon: Iptv,
  },
  {
    title: "24-Hour Security",
    description:
      "Enjoy greater peace of mind with continuous CCTV monitoring across key areas of the hotel, helping ensure a safe and secure environment.",
    image: "/images/facilities/security.png",
    icon: Security,
  },
  {
    title: "Mini Bar",
    description:
      "Enjoy freshly prepared BBQ favorites and refreshing drinks in a relaxed setting, perfect for unwinding and spending memorable evenings together.",
    image: "/images/facilities/minibar.png",
    icon: BarCup,
  },
  {
    title: "Butler Service",
    description:
      "Enjoy personalized butler service, providing attentive assistance, seamless comfort, and exceptional care throughout your stay.",
    image: "/images/facilities/butler-service.png",
    icon: ButlerService,
  },
  {
    title: "Housekeeping",
    description:
      "Enjoy a fresh, clean, and comfortable room throughout your stay with our attentive and reliable daily housekeeping service.",
    image: "/images/facilities/house-keeping.png",
    icon: Housekeeping,
  },
  {
    title: "Valet Laundry",
    description:
      "Keep your clothes fresh, clean, and ready throughout your stay with our convenient and reliable professional laundry service.",
    image: "/images/facilities/valet-laundry.png",
    icon: Laundry,
  },
  {
    title: "Business Center",
    description:
      "Stay productive while traveling with convenient business facilities designed for work and professional needs.",
    image: "/images/facilities/business-center.png",
    icon: Building,
  },

  // {
  //   title: "",
  //   description: "",
  //   image: "/images/facilities/building.png",
  // },
];

const hasThreeItemFinalRow = (facilities.length + 1) % 4 === 3;
const firstFacilityIndexInFinalRow = facilities.length - 3;
</script>

<template>
  <section
    aria-labelledby="facilities-amenities-title"
    class="pt-4 text-ink sm:pt-16 md:pt-20 desktop:pt-24"
  >
    <BaseContainer size="xl">
      <FadeReveal>
        <div class="text-center">
          <h2
            id="facilities-amenities-title"
            class="section-title"
          >
            Our Hotel Facilities
          </h2>
        </div>
      </FadeReveal>

      <FadeReveal :stagger="0.045" :distance="24">
        <div class="mt-4 grid gap-4 sm:mt-12 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          <div
            data-reveal-item
            class="flex flex-col justify-center px-5 py-6 sm:min-h-72 sm:px-8 sm:py-10 lg:aspect-[4/5] lg:px-5 xl:px-8"
          >
            <h3
              class="font-display text-xl lg:text-[22px] desktop:text-[28px] text-[#A75B27] font-semibold"
            >
              Everything You Need,<br />All in One Place
            </h3>
            <div class="mt-4 h-1 w-20 bg-[#C9752D]"></div>
            <p class="mt-6 text-sm leading-6 text-[#373737]">
              Thoughtfully designed facilities make your stay more comfortable,
              convenient, and memorable.
            </p>
          </div>

          <div
            v-for="(facility, index) in facilities"
            :key="facility.title"
            data-reveal-item
            :class="
              hasThreeItemFinalRow && index === firstFacilityIndexInFinalRow
                ? 'lg:col-start-2'
                : undefined
            "
          >
            <article
              class="animated-border group relative isolate aspect-[4/5] overflow-hidden text-paper"
            >
              <BaseImage
                :src="facility.image"
                :alt="facility.title"
                :width="640"
                :height="800"
                sizes="xs:100vw sm:50vw lg:25vw"
                class="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[var(--ease-premium)] group-hover:scale-[1.035]"
              />

              <div class="absolute inset-x-0 bottom-0 z-10 px-6 pb-6">
                <div
                  class="py-1.5 px-2.5 bg-[#23272E] inline-block"
                  v-if="facility.icon"
                >
                  <component
                    :is="facility.icon"
                    class="size-8"
                    aria-hidden="true"
                  />
                  <p
                    class="mt-3 text-center text-sm text-white"
                    aria-hidden="true"
                  >
                    {{ String(index + 1).padStart(2, "0") }}
                  </p>
                </div>

                <h3
                  class="mt-4 font-display text-xl lg:text-[22px] desktop:text-[28px] text-[#EED4A3] font-semibold"
                >
                  {{ facility.title }}
                </h3>
                <p class="mt-4 text-sm text-white/90">
                  {{ facility.description }}
                </p>
              </div>
            </article>
          </div>
        </div>
      </FadeReveal>
    </BaseContainer>
  </section>
</template>
