<template>
  <section aria-labelledby="facilities-relaxation-title" class="bg-paper py-16 text-ink md:py-20 desktop:pb-32 desktop:pt-[140px]">
    <BaseContainer size="xl">
      <FadeReveal>
        <div class="text-center">
          <h2 id="facilities-relaxation-title" class="section-title">
            Designed for Rest &amp; Relaxation
          </h2>
        </div>
      </FadeReveal>

      <FadeReveal :stagger="0.08" :distance="28">
        <div class="mt-10 grid gap-2 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
          <div v-for="image in relaxationImages" :key="image.src" data-reveal-item
            class="aspect-[4/3] overflow-hidden bg-line/40">
            <BaseImage :src="image.src" :alt="image.alt" :width="760" :height="570" sizes="xs:100vw sm:50vw lg:33vw"
              class="h-full w-full object-cover transition-transform duration-[1000ms] ease-[var(--ease-premium)] hover:scale-[1.025]" />
          </div>
        </div>
      </FadeReveal>

      <FadeReveal>
        <div class="mx-auto mt-16 flex max-w-xl flex-col items-center text-center md:mt-20 desktop:mt-24">
          <h3
            class="section-title max-w-[604px]">
            Dedicated Team Always At Your Service
          </h3>
          <BaseArrowCta to="/contact" variant="gold" class="mt-8">
            Contact Us Now
          </BaseArrowCta>
        </div>
      </FadeReveal>
    </BaseContainer>
  </section>
</template>

<script setup lang="ts">
interface RelaxationImage {
  src: string
  alt: string
}

const relaxationImages: RelaxationImage[] = [
  {
    src: '/images/facilities/pool-1.png',
    alt: 'Poolside loungers beside the swimming pool at Q Hotel Dhaka',
  },
  {
    src: '/images/facilities/pool-2.png',
    alt: 'Outdoor swimming pool at night at Q Hotel Dhaka',
  },
  {
    src: '/images/facilities/pool-3.png',
    alt: 'Poolside lounge and bar at Q Hotel Dhaka',
  },
]
</script>
