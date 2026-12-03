<!--
  Meeting setup list: editorial rows — thin divider, the admin's icon, title +
  description. Centered inside the parent column, no cards or shadows.
-->
<template>
  <ul>
    <li
      v-for="setup in setups"
      :key="setup.title"
      class="border-t border-[#d8d3cb] py-7"
    >
      <div class="flex items-center gap-5 sm:gap-8">
        <div class="flex w-[44px] shrink-0 justify-center sm:w-[70px]">
          <img
            v-if="setup.icon"
            :src="setup.icon"
            alt=""
            width="32"
            height="32"
            loading="lazy"
            class="h-6 w-6 object-contain sm:h-8 sm:w-8"
          >
        </div>
        <div class="min-w-0">
          <h4 class="text-sm font-medium text-[#282522] sm:text-base">
            {{ setup.title }}
          </h4>
          <p class="mt-1.5 text-xs leading-[1.6] text-[#6b645c] sm:text-[13px]">
            {{ setup.description }}
          </p>
        </div>
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
import type { EventHallSetup } from '#shared/types/eventHall'

defineProps<{
  setups: EventHallSetup[]
}>()
</script>
