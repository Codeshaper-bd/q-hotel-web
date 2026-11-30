<template>
  <!-- Fixed-aspect photo tile for the Featured Highlights mosaic; the wrapper
       carries the aspect ratio and flex sizing so BaseImage can fill it. -->
  <div :class="['group isolate overflow-hidden bg-line/40', aspectClass, basisClass]">
    <BaseImage
      :src="src"
      :alt="alt"
      :width="width"
      :height="height"
      :sizes="`xs:480px md:${width}px`"
      :quality="90"
      class="transition-transform duration-normal ease-premium group-hover:scale-105"
    />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  src: string
  alt: string
  width: number
  height: number
  aspectClass: string
  basisClass?: string
}>()
</script>
