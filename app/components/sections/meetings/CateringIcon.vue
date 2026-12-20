<!--
  Decorative line icon placed as in its Figma icon frame: the artwork group is
  inset inside the square (frameClass) and its stroke may overhang that group
  (artClass). Insets are percentages, so the icon keeps its geometry at any
  size the caller gives the root (e.g. size-8).
-->
<template>
  <span class="relative block overflow-hidden" aria-hidden="true">
    <span :class="['absolute', icon.frameClass]">
      <span :class="['absolute', icon.artClass]">
        <img
          :src="icon.src"
          alt=""
          :width="icon.width"
          :height="icon.height"
          loading="lazy"
          class="block size-full max-w-none"
        >
      </span>
    </span>
  </span>
</template>

<script setup lang="ts">
export interface CateringIconAsset {
  src: string
  /** The SVG's own root size */
  width: number
  height: number
  /** Inset of the artwork group within the icon square */
  frameClass: string
  /** Inset of the artwork within its group (stroke overhang) */
  artClass: string
}

defineProps<{
  icon: CateringIconAsset
}>()
</script>
