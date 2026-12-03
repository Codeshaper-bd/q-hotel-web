<template>
  <NuxtLink
    to="/"
    class="flex shrink-0 items-center"
    :aria-label="`${siteName} — home`"
  >
    <!-- Sized per breakpoint to the Figma frames (158 / 185 / 213px wide) so
         the lockup leaves room for the currency and menu buttons on phones. -->
    <div :class="['h-7 w-[158px] max-[379px]:h-6 max-[379px]:w-[132px] md:h-[33px] md:w-[185px] lg:h-[38px] lg:w-[213px]', uploadedLogo ? '' : 'logo-inked']">
      <!-- An uploaded logo has an unknown aspect ratio, so only its width is
           asked for and it is contained in the frame. SVG is left as it is -->
      <NuxtImg
        v-if="uploadedLogo && !uploadedLogo.endsWith('.svg')"
        :src="uploadedLogo"
        :alt="siteName"
        :width="426"
        format="webp"
        fetchpriority="high"
        class="h-full w-full object-contain object-left"
      />
      <img
        v-else-if="uploadedLogo"
        :src="uploadedLogo"
        :alt="siteName"
        width="214"
        height="38"
        fetchpriority="high"
        class="h-full w-full object-contain object-left"
      >
      <BaseImage
        v-else
        src="/images/brand/q-hotel-logo_transparent.png"
        :alt="siteName"
        :width="214"
        :height="38"
        fit="contain"
        priority
      />
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
const settings = useSiteSettings()

const siteName = computed(() => settings.value?.siteName ?? 'Q Hotel Dhaka')

/** The header sits on paper, so it always takes the dark logo */
const uploadedLogo = computed(() => settings.value?.branding.logoDark ?? null)
</script>

<style scoped>
/* The built-in lockup is a single white asset, inverted to ink over paper */
.logo-inked {
  filter: brightness(0) saturate(100%);
}
</style>
