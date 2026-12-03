<template>
  <BaseSection
    labelled-by="about-intro-title"
    tone="paper"
    spacing="lg"
    container-size="xl"
    class="!pb-4 sm:!pb-8"
  >
    <div class="mx-auto flex flex-col items-center text-center">
      <LogoDraw class="size-[60px] text-[#D78C38]" />

      <BaseTitle
        is-brisk
        id="about-intro-title"
        title-class="mt-6 max-w-[480px]"
      >
        Your Perfect Stay Begins Here in Dhaka
      </BaseTitle>
      <FadeReveal
        :stagger="0.08"
        :duration="0.8"
        :distance="20"
        start="top 94%"
        class="max-w-[961px]"
      >
        <p
          data-reveal-item
          class="mt-6 text-base leading-7 sm:text-lg font-medium text-[#505155] max-w-[961px]"
        >
          Welcome to Q Hotel Dhaka, where modern comfort meets warm hospitality in
          the new heart of the city. Designed for both business and leisure
          travelers, Q Hotel offers a seamless blend of contemporary style,
          personalized service, and exceptional convenience to ensure every guest
          enjoys a memorable stay.
        </p>
        <p
          data-reveal-item
          class="mt-5 text-base leading-7 text-[#505155] sm:text-lg font-medium max-w-[961px]"
        >
          At Q Hotel Dhaka, we are committed to creating a relaxing and welcoming
          experience from the moment you arrive. Our thoughtfully designed rooms
          and suites feature elegant interiors, modern amenities, and everything
          you need for a comfortable stay. Whether you're visiting for a business
          trip, a family vacation, or a weekend getaway, our dedicated team is
          here to provide attentive service and make every moment of your stay
          truly exceptional.
        </p>
      </FadeReveal>
    </div>

    <div
      ref="imagesRef"
      class="mt-14 grid gap-4 sm:grid-cols-[2fr_1fr]"
    >
      <div
        data-intro-image
        class="relative aspect-[4/3] overflow-hidden sm:aspect-auto sm:h-[420px] lg:h-[700px]"
      >
        <BaseImage
          src="/images/about/about-us-main.png"
          alt="Q Hotel Dhaka lounge and dining area with warm ambient lighting"
          :width="1138"
          :height="700"
          :quality="90"
          sizes="xs:1138px"
          class="absolute inset-0"
        />
      </div>
      <div
        data-intro-image
        class="relative aspect-[4/3] overflow-hidden sm:aspect-auto sm:h-[420px] lg:h-[700px]"
      >
        <BaseImage
          src="/images/about/about-us-sidebar.png"
          alt="Q Hotel Dhaka dining room with stone feature wall and warm lighting"
          :width="558"
          :height="700"
          :quality="90"
          sizes="xs:558px"
          class="absolute inset-0"
        />
      </div>
    </div>
  </BaseSection>
</template>

<script setup lang="ts">
const imagesRef = ref<HTMLElement | null>(null)
useWaveReveal(imagesRef, "[data-intro-image]", {
  offset: 0.05,
  duration: 0.85,
})
</script>
