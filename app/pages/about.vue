<template>
  <div>
    <PageBanner
      is-brisk
      is-short-on-laptop
      is-full-screen-on-phones
      phone-image-class="max-md:!top-auto max-md:!bottom-0 max-md:!left-[-64vw] max-md:!right-auto max-md:!h-auto max-md:!w-[210vw] max-md:max-w-none max-md:[mask-image:linear-gradient(180deg,transparent,#000_18%)]"
      phone-backdrop-class="max-md:bg-[#2A3044]"
      title="Welcome To Q Hotel Dhaka"
      image="/images/about/about-us.png"
      title-class="max-w-[600px] font-bold"
    >
      <template #scroll-cue>
        <span
          class="absolute bottom-10 left-1/2 hidden h-14 w-8 -translate-x-1/2 items-start justify-center rounded-full border border-paper/70 pt-2.5 motion-safe:sm:flex"
          aria-hidden="true"
        >
          <span class="scroll-cue-dot h-2 w-1 rounded-full bg-paper" />
        </span>
      </template>
    </PageBanner>
    <AboutIntro />
    <AboutSignatureExperiences />
    <AboutReservationCta />
  </div>
</template>

<script setup lang="ts">
useSeoMetaData({
  title: 'About Us',
  description: 'Discover the story behind Q Hotel Dhaka — refined comfort, warm hospitality, and personalized service in the heart of the city.',
  path: '/about'
})
</script>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .scroll-cue-dot {
    animation: scroll-cue 1.8s ease-in-out infinite;
  }
}

@keyframes scroll-cue {
  0%, 100% {
    transform: translateY(0);
    opacity: 1;
  }
  60% {
    transform: translateY(0.85rem);
    opacity: 0.3;
  }
}
</style>