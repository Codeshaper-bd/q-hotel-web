<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  titlePlacement?: 'intro' | 'section'
}>(), {
  title: 'Exceptional Dining for Every Occasion',
  titlePlacement: 'intro',
})

const cateringOptions = [
  {
    title: 'Coffee Breaks & Working Lunches',
    description: 'Fresh pastries, specialty coffee and light menus to keep the day moving.',
    image: 'https://cdn.prod.website-files.com/673e8d5bfb8e089fa4735b1c/6808b26da0feca2e6be37575_shutterstock_2492680497.jpg',
    alt: 'Coffee and pastries arranged for a conference break',
    useNativeImage: true,
  },
  {
    title: 'Buffets',
    description: 'A generous spread of Bangladeshi and international favourites.',
    image: 'https://static.wixstatic.com/media/211ec8_7a09250d82a84e7c8f4125a7880a3a5d~mv2.jpg/v1/fill/w_1024%2Ch_1024%2Cal_c/211ec8_7a09250d82a84e7c8f4125a7880a3a5d~mv2.jpg',
    alt: 'A catered buffet with appetizers and salads',
  },
  {
    title: 'Set Menus & Canapés',
    description: 'Plated courses and elegant bites for formal dinners and receptions.',
    image: 'https://images.unsplash.com/photo-1750943047277-7d7b263cd97e?auto=format&fit=crop&fm=jpg&q=82&w=1100',
    alt: 'A chef carefully plating an appetizer',
  },
  {
    title: 'Weddings & Banquets',
    description: 'Thoughtful menus and polished service for life’s biggest celebrations.',
    image: 'https://images.ctfassets.net/mmjx9t689ylz/1Sjyya8G9YG7VHgDBR5ofl/11f875bd94bfafb81ad7b748c35fba05/Paris-wedding-32-100216mc.jpg',
    alt: 'An elegant banquet table decorated with flowers and candlelight',
  },
]
</script>

<template>
  <section aria-labelledby="catering-title" class="bg-[#FAF6ED] py-16 text-[#171717] md:py-20 desktop:py-24">
    <BaseContainer size="xl">
      <BaseTitle
        v-if="titlePlacement === 'section'"
        id="catering-title"
        class="mb-10"
      >
        {{ title }}
      </BaseTitle>

      <div class="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-12">
        <FadeReveal class="relative aspect-[1.12/1] w-full sm:aspect-[1.35/1]">
          <div class="absolute inset-0 overflow-hidden">
            <BaseImage
              src="https://images.unsplash.com/photo-1750943047277-7d7b263cd97e?auto=format&fit=crop&fm=jpg&q=82&w=1400"
              alt="A chef carefully plating an appetizer for an event"
              :width="1400"
              :height="1040"
              sizes="xs:65vw sm:65vw lg:44vw"
              class="h-full w-full object-cover"
            />
          </div>
          <div class="absolute bottom-0 right-0 z-10 aspect-square w-[35%] overflow-hidden border-4 border-[#FAF6ED] sm:border-[6px]">
            <BaseImage
              src="https://static.wixstatic.com/media/211ec8_7a09250d82a84e7c8f4125a7880a3a5d~mv2.jpg/v1/fill/w_1024%2Ch_1024%2Cal_c/211ec8_7a09250d82a84e7c8f4125a7880a3a5d~mv2.jpg"
              alt="A selection of canapés and salads prepared for guests"
                :width="800"
                :height="800"
              sizes="xs:35vw sm:35vw lg:22vw"
            />
          </div>
        </FadeReveal>

        <FadeReveal direction="up" class="lg:pl-1">
          <p class="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#A4663E]">Catering</p>
          <h2 v-if="titlePlacement === 'intro'" id="catering-title" class="font-display text-4xl font-normal leading-[1.05] text-[#0D1117] sm:text-5xl">
            {{ title }}
          </h2>
          <div class="my-6 h-px w-16 bg-[#C9A45C]" aria-hidden="true" />
          <p class="max-w-2xl text-base leading-7 text-[#393936] sm:text-lg">
            From a morning board meeting to a banquet, our culinary team shapes each menu around your event, its schedule and the guests at your table.
          </p>
          <p class="mt-4 text-sm leading-6 text-[#666158]">
            Halal, vegetarian and allergy-aware menus are available on request.
          </p>
          <BaseArrowCta to="/contact" variant="gold" class="mt-5 self-start">
            Plan your event
          </BaseArrowCta>
        </FadeReveal>
      </div>

      <ul class="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <li v-for="(option, index) in cateringOptions" :key="option.title">
          <FadeReveal :distance="20" :delay="index * 0.06" class="h-full">
            <article class="group relative h-72 overflow-hidden sm:h-80">
              <img
                v-if="option.useNativeImage"
                :src="option.image"
                :alt="option.alt"
                width="720"
                height="900"
                loading="lazy"
                decoding="async"
                class="h-full w-full object-cover transition-transform duration-[900ms] ease-premium group-hover:scale-[1.03]"
              >
              <BaseImage
                v-else
                :src="option.image"
                :alt="option.alt"
                :width="720"
                :height="900"
                sizes="xs:100vw sm:50vw xl:25vw"
                class="transition-transform duration-[900ms] ease-premium group-hover:scale-[1.03]"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-[#17130F]/90 via-[#17130F]/20 to-transparent" aria-hidden="true" />
              <div class="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
                <h3 class="font-display text-2xl leading-tight sm:text-[1.7rem]">{{ option.title }}</h3>
                <div class="my-3 h-px w-12 bg-[#C9A45C]" aria-hidden="true" />
                <p class="text-sm leading-5 text-white/90">{{ option.description }}</p>
              </div>
            </article>
          </FadeReveal>
        </li>
      </ul>

      <p class="mt-8 border-t border-[#D8CFC2] pt-5 text-center font-display text-xl italic text-[#393936] sm:text-2xl">
        “Every menu begins with a conversation.”
        <span class="mt-2 block font-sans text-[0.65rem] font-semibold not-italic uppercase tracking-[0.18em] text-[#A4663E] sm:ml-3 sm:mt-0 sm:inline">— Q Dhaka Culinary Team</span>
      </p>
    </BaseContainer>
  </section>
</template>
