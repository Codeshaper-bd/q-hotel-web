<!--
  Meetings & Events catering (Figma 6631:92, "Catering" block): the same
  editorial card as the venues above it (VenueEditorialCard), then a
  Culinary Experience block — six highlights, and a "See more" reveal with a
  keyboard-accessible tab pair, Catering Menus vs. Service Styles, each a
  list of icon rows. Mirrors the venues' Capacity Overview block so the page
  reads as one repeating rhythm.
-->
<template>
  <!-- id="catering" is the deep-link target of the home page's Catering CTA;
       scroll-margin keeps the card clear of the fixed header -->
  <section
    id="catering"
    aria-labelledby="meetings-catering-title"
    class="scroll-mt-[var(--header-height)] bg-[#F5F1E9] text-[#171717]"
  >
    <BaseContainer size="xl" class="pt-14">
      <VenueEditorialCard
        title="Catering"
        title-id="meetings-catering-title"
        title-tag="h2"
        :description="description"
        :ideal-for="idealFor"
        :images="images"
        :image-quality="90"
      >
        <template #cta>
          <BaseArrowCta to="/contact" variant="gold" class="self-start">
            Contact Us for Catering
          </BaseArrowCta>
        </template>
      </VenueEditorialCard>
    </BaseContainer>

    <div class="mx-auto w-full max-w-[760px] px-5 pb-16 pt-11 sm:px-6 desktop:pb-[70px] desktop:pt-24">
      <!-- ── CULINARY EXPERIENCE ── -->
      <div class="flex items-center gap-4">
        <span class="h-px flex-1 bg-[#282522]/25" aria-hidden="true" />
        <h3 class="text-sm font-[350] uppercase text-[#0F0F10]">
          Culinary Experience
        </h3>
        <span class="h-px flex-1 bg-[#282522]/25" aria-hidden="true" />
      </div>

      <ul class="mt-10 grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-3 sm:gap-x-10">
        <li
          v-for="highlight in highlights"
          :key="highlight.label"
          class="flex flex-col items-center gap-2 text-center"
        >
          <CateringIcon :icon="highlight.icon" class="size-8" />
          <span class="text-sm font-[350] uppercase leading-5 text-[#373737]">
            {{ highlight.label }}
          </span>
        </li>
      </ul>

      <!-- Catering menus / service styles (animated expand). One grid row
           going 0fr to 1fr, as in the venues' Capacity Overview, so Safari
           collapses it fully. -->
      <div class="mx-auto mt-10 w-full max-w-[600px] border-t border-[#5051553D]">
        <div
          class="catering-expand grid"
          :class="isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
          :inert="isExpanded ? undefined : true"
        >
          <div
            class="catering-fade min-h-0 overflow-hidden"
            :class="isExpanded ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0'"
          >
            <div ref="tabsAnchor">
              <div
                role="tablist"
                aria-label="Catering details"
                class="flex justify-center gap-10 border-b border-[#5051553D] py-6 sm:gap-[60px]"
              >
                <button
                  v-for="tab in tabs"
                  :id="`${tabControlBaseId}-${tab.value}`"
                  :key="tab.value"
                  type="button"
                  role="tab"
                  :aria-selected="activeTab === tab.value"
                  :aria-controls="`${tabPanelBaseId}-${tab.value}`"
                  :tabindex="activeTab === tab.value ? 0 : -1"
                  class="flex items-center gap-1.5 text-sm font-medium uppercase underline underline-offset-2 transition-colors duration-fast"
                  :class="activeTab === tab.value ? 'text-[#D78C38]' : 'text-[#0F0F10] hover:text-[#D78C38]'"
                  @click="activeTab = tab.value"
                  @keydown="onTabKeydown"
                >
                  {{ tab.label }}
                  <IconArrowDown
                    class="shrink-0"
                    :color="activeTab === tab.value ? '#D78C38' : '#0F0F10'"
                    aria-hidden="true"
                  />
                </button>
              </div>

              <div
                v-for="tab in tabs"
                :id="`${tabPanelBaseId}-${tab.value}`"
                :key="tab.value"
                role="tabpanel"
                :aria-labelledby="`${tabControlBaseId}-${tab.value}`"
                :hidden="activeTab !== tab.value"
              >
                <ul>
                  <li
                    v-for="item in tab.items"
                    :key="item.title"
                    class="flex items-start gap-4 py-8 sm:gap-[22px] [&:not(:first-child)]:border-t [&:not(:first-child)]:border-[#5051553D]"
                  >
                    <CateringIcon :icon="item.icon" class="size-12 shrink-0 sm:size-[62px]" />
                    <div class="min-w-0">
                      <h4 class="text-base font-[350] leading-6 text-[#0F0F10]">
                        {{ item.title }}
                      </h4>
                      <p class="mt-1 text-sm font-[350] leading-5 text-[#505155]">
                        {{ item.description }}
                      </p>
                    </div>
                  </li>
                </ul>
              </div>

              <div class="mt-4 flex justify-center">
                <button
                  type="button"
                  class="text-sm font-medium uppercase text-[#0F0F10] underline underline-offset-4 transition-colors duration-fast hover:text-[#c6a15b]"
                  @click="collapse"
                >
                  See Less
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="!isExpanded" class="mt-12 flex justify-center">
          <button
            type="button"
            class="text-sm font-medium uppercase text-[#0F0F10] underline underline-offset-4 transition-colors duration-fast hover:text-[#c6a15b]"
            @click="isExpanded = true"
          >
            See More
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { CateringIconAsset } from './CateringIcon.vue'

const ASSET_DIR = '/images/meetings/catering/venue'

const description
  = 'At Q Dhaka, our dedicated culinary team brings creativity, craftsmanship and attention to detail to every occasion. From intimate business meetings and corporate conferences to elegant celebrations and private gatherings, we offer thoughtfully curated menus and personalized dining experiences tailored to your event\'s schedule, service style, guest count and dietary requirements. Every detail is carefully considered to ensure a seamless dining experience that complements the occasion and leaves a lasting impression on your guests.'

const idealFor = ['Corporate Meetings', 'Conferences', 'Private Events', 'Celebrations']

const images = {
  feature: {
    src: '/images/all/catering.png',
    alt: 'A chef plating seared salmon with asparagus and edible flowers, wearing a Q Dhaka apron',
  },
  lounge: {
    src: `${ASSET_DIR}/catering-chefs.jpg`,
    alt: 'Chefs preparing fresh vegetables and dishes in a bright professional kitchen',
  },
  architectural: {
    src: `${ASSET_DIR}/catering-canapes-service.jpg`,
    alt: 'A server in a waistcoat and bow tie offering a tray of canapés at an outdoor reception',
  },
}

/**
 * Icon geometry follows the Figma icon frames: `frameClass` places the
 * artwork group inside its square, `artClass` lets the stroke overhang it,
 * and width/height are the SVG's own root size.
 */
function icon(file: string, width: number, height: number, frameClass = 'inset-0', artClass = 'inset-0'): CateringIconAsset {
  return { src: `${ASSET_DIR}/${file}`, width, height, frameClass, artClass }
}

const highlights = [
  { label: 'Tailored Menus', icon: icon('hl-tailored-menus.svg', 22, 28, 'inset-[8.33%_16.67%_8.33%_16.66%]', 'inset-[-1.87%_-2.34%]') },
  { label: 'Flexible Service Styles', icon: icon('hl-service-styles.svg', 32, 32) },
  { label: 'Dietary Considerations', icon: icon('hl-dietary.svg', 32, 32) },
  { label: 'Personalized Dining', icon: icon('hl-personalized-dining.svg', 28, 24, 'inset-[16.67%_8.33%_12.5%_8.34%]', 'inset-[-2.21%_-1.87%_-2.21%_-1.88%]') },
  { label: 'Expert Culinary Team', icon: icon('hl-culinary-team.svg', 22, 28, 'inset-[8.33%_16.67%_8.33%_16.66%]', 'inset-[-1.87%_-2.34%]') },
  { label: 'Guest-Focused Service', icon: icon('hl-guest-focused.svg', 29, 28, 'inset-[8.33%_5.68%_8.33%_5.66%]', 'inset-[-1.87%_-1.76%]') },
]

type TabValue = 'menus' | 'styles'

const tabs: { label: string, value: TabValue, items: { title: string, description: string, icon: CateringIconAsset }[] }[] = [
  {
    label: 'Catering Menus',
    value: 'menus',
    items: [
      {
        title: 'Breakfast & Coffee Breaks',
        description: 'Freshly prepared breakfast selections, light refreshments and beverages for meetings and conferences.',
        icon: icon('menu-breakfast.svg', 62, 62),
      },
      {
        title: 'Lunch & Dinner Menus',
        description: 'Thoughtfully curated culinary selections tailored to the nature and schedule of your event.',
        icon: icon('menu-lunch-dinner.svg', 50, 50, 'inset-[8.33%_10.42%_12.5%_10.41%]', 'inset-[-1.02%]'),
      },
      {
        title: 'Canapés & Receptions',
        description: 'Elegant small bites and refreshments for networking events and social gatherings.',
        icon: icon('menu-canapes.svg', 62, 62),
      },
      {
        title: 'Celebration & Banquet Menus',
        description: 'Personalized menus designed to complement special celebrations and formal gatherings.',
        icon: icon('menu-celebration.svg', 62, 62),
      },
    ],
  },
  {
    label: 'Service Styles',
    value: 'styles',
    items: [
      {
        title: 'Buffet Service',
        description: 'A thoughtfully curated selection of dishes, elegantly presented for guests to enjoy at their own pace, ideal for conferences and larger gatherings.',
        icon: icon('style-buffet.svg', 53, 27, 'inset-[37.5%_8.33%_20.83%_8.33%]', 'inset-[-1.94%_-0.97%_-1.93%_-0.97%]'),
      },
      {
        title: 'Plated Dining',
        description: 'Individually prepared and beautifully presented courses, offering a refined dining experience for formal dinners and intimate gatherings.',
        icon: icon('style-plated.svg', 50, 41, 'inset-[18.75%_10.42%_16.67%_10.42%]', 'inset-[-1.25%_-1.02%]'),
      },
      {
        title: 'Coffee Break Service',
        description: 'Freshly baked pastries, light refreshments and beverages, thoughtfully arranged to complement your meeting or conference schedule.',
        icon: icon('style-coffee-break.svg', 42, 46, 'inset-[13.54%_17.71%_13.54%_15.63%]', 'inset-[-1.11%_-1.21%]'),
      },
      {
        title: 'Reception Service',
        description: 'Elegant canapés, light bites and refreshing beverages, perfectly suited to networking events, receptions and social gatherings.',
        icon: icon('style-reception.svg', 62, 62),
      },
    ],
  },
]

const tabControlBaseId = useId()
const tabPanelBaseId = useId()
const activeTab = ref<TabValue>('menus')
const isExpanded = ref(false)
const tabsAnchor = ref<HTMLElement | null>(null)

/** Close the reveal and bring the tabs' position back into view */
function collapse() {
  const anchorTop = tabsAnchor.value?.getBoundingClientRect().top ?? 0
  isExpanded.value = false

  if (anchorTop !== 0) {
    window.scrollTo({ top: window.scrollY + anchorTop - 120, behavior: 'smooth' })
  }
}

/** Arrow / Home / End move between tabs (WAI-ARIA tabs pattern) */
function onTabKeydown(event: KeyboardEvent) {
  const currentIndex = tabs.findIndex(tab => tab.value === activeTab.value)
  const lastIndex = tabs.length - 1
  const nextIndex = {
    ArrowRight: currentIndex === lastIndex ? 0 : currentIndex + 1,
    ArrowLeft: currentIndex === 0 ? lastIndex : currentIndex - 1,
    Home: 0,
    End: lastIndex,
  }[event.key]

  const nextTab = nextIndex === undefined ? undefined : tabs[nextIndex]
  if (!nextTab) return

  event.preventDefault()
  activeTab.value = nextTab.value
  document.getElementById(`${tabControlBaseId}-${nextTab.value}`)?.focus()
}
</script>

<style scoped>
.catering-expand {
  transition: grid-template-rows var(--duration-normal) var(--ease-premium);
}

.catering-fade {
  transition:
    opacity var(--duration-normal) var(--ease-premium),
    transform var(--duration-normal) var(--ease-premium);
}

@media (prefers-reduced-motion: reduce) {
  .catering-expand,
  .catering-fade {
    transition: none;
  }
}
</style>
