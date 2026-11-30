<template>
  <BaseSection
    labelled-by="about-reservation-title"
    tone="paper"
    spacing="lg"
    container-size="xl"
    class="!pb-14 !pt-4 sm:!pt-5 md:!pb-16 desktop:!pb-24"
  >
    <div class="flex flex-col items-center text-center">
      <BaseTitle id="about-reservation-title" is-brisk>
        Make a Reservation Today
      </BaseTitle>

      <FadeReveal
        :duration="0.75"
        :distance="20"
        start="top 96%"
        class="mt-5 flex flex-wrap items-center justify-center gap-3"
      >
        <BaseArrowCta to="/rooms" variant="gold">
          Reserve Now
        </BaseArrowCta>
      </FadeReveal>
    </div>
  </BaseSection>
</template>
