<template>
  <!--
    Newsletter sign-up closing every page just above the footer: one serif line
    of invitation, then a single email field joined to a gold "Subscribe"
    control — the same split-with-arrow CTA shape used across the site.
  -->
  <section
    ref="sectionRef"
    aria-labelledby="newsletter-title"
    class="bg-paper px-5 pb-16 text-center text-ink sm:px-6 md:pb-20"
  >
    <!-- The title animates itself (words rise, like the hero); the form then
         rises in as the same wave the other sections use (useWaveReveal) -->
    <div>
      <h2
        id="newsletter-title"
        ref="titleRef"
        class="mx-auto max-w-[36rem] font-display text-xl font-normal leading-[1.45] text-ink sm:text-2xl sm:leading-[34px]"
      >
        Be the first to receive exclusive offers, the latest updates, and
        <br class="hidden sm:block">
        unforgettable experiences at Q Hotel Dhaka.
      </h2>

      <form
        data-newsletter-form
        class="mx-auto mt-6 flex w-full max-w-[34rem] items-stretch border border-champagne/60 bg-cream p-0.5"
        :aria-busy="status === 'submitting'"
        @submit.prevent="subscribe"
      >
        <label for="newsletter-email" class="sr-only">Your email address</label>
        <input
          id="newsletter-email"
          v-model="email"
          type="email"
          required
          maxlength="190"
          autocomplete="email"
          :aria-invalid="status === 'error' ? 'true' : undefined"
          aria-describedby="newsletter-feedback"
          placeholder="Your email here"
          class="min-h-11 min-w-0 flex-1 bg-transparent px-4 text-sm text-ink placeholder:text-ink/60 focus:outline-none"
        >

        <!-- Gold two-part control: label + arrow, like BaseArrowCta, but a real
             submit button so Enter in the field also subscribes -->
        <button
          type="submit"
          :disabled="status === 'submitting'"
          class="group flex shrink-0 items-stretch gap-1 text-night disabled:cursor-wait focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <span
            class="flex min-h-11 items-center bg-champagne px-4 text-[0.7rem] font-semibold uppercase transition-colors duration-fast group-hover:bg-gold group-focus-visible:bg-gold"
          >
            <!-- Phones hide the arrow cell, so the label shows the wait -->
            <span v-if="status === 'submitting'" class="sm:hidden">Sending…</span>
            <span :class="{ 'max-sm:hidden': status === 'submitting' }">Subscribe</span>
          </span>
          <span
            class="max-sm:!hidden flex min-h-11 w-11 items-center justify-center bg-champagne transition-colors duration-fast group-hover:bg-gold group-focus-visible:bg-gold"
            aria-hidden="true"
          >
            <BaseSpinner v-if="status === 'submitting'" class="size-5" />
            <svg
              v-else
              class="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M7 17L17 7M9 7h8v8" />
            </svg>
          </span>
        </button>
      </form>

      <!-- Always present, so screen readers announce the outcome -->
      <p
        id="newsletter-feedback"
        role="status"
        class="mt-3 min-h-5 text-sm font-medium"
        :class="status === 'error' ? 'text-[#B3261E]' : 'text-moss'"
      >
        <span v-if="status === 'submitting'" class="sr-only">Sending</span>
        <template v-else-if="status === 'error'">{{ errorMessage }}</template>
      </p>
      <p class="text-xs leading-5 text-ink/75">
        We use your email only to send hotel news and offers. Read our
        <NuxtLink to="/privacy-policy" class="underline underline-offset-2 hover:text-copper">Privacy Policy</NuxtLink>.
      </p>
    </div>
  </section>

  <BaseSuccessDialog
    v-model="isSubscribedOpen"
    title="You're Subscribed"
    description="Thank you for subscribing. You will now be the first to hear about exclusive offers, the latest updates, and experiences at Q Hotel Dhaka."
  />
</template>

<script setup lang="ts">
import BaseSuccessDialog from '~/components/base/BaseSuccessDialog.vue'

const { email, status, errorMessage, subscribe } = useNewsletterSubscription()

// The confirmation is a dialog, opened each time a sign-up goes through
const isSubscribedOpen = ref(false)
watch(status, (value) => {
  if (value === 'success') isSubscribedOpen.value = true
})

const sectionRef = ref<HTMLElement | null>(null)
const titleRef = ref<HTMLElement | null>(null)
useWordReveal(titleRef)
useWaveReveal(sectionRef, '[data-newsletter-form]')
</script>
