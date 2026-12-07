<template>
  <div>
    <AppPreloader />
    <NuxtLayout>
      <NuxtPage :transition="pageTransition" />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
const { $lenis } = useNuxtApp()
const route = useRoute()

/**
 * Jumps to the top between the old page leaving and the new one revealing.
 * The router only scrolls after the transition, so a visitor navigating from
 * the footer would otherwise have the new page's reveals see themselves as
 * already scrolled past and render without animating.
 */
function resetScroll() {
  if ($lenis) {
    $lenis.scrollTo(0, { immediate: true, force: true })
    return
  }

  window.scrollTo({ top: 0, behavior: 'instant' })
}

const pageTransition = computed(() => ({
  name: route.path === '/booking-confirmed' ? 'booking-confirmation' : 'page',
  onAfterLeave: resetScroll
}))
</script>
