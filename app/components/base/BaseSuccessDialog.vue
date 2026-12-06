<template>
  <!--
    Success alert dialog: confirms a submitted form (contact message,
    newsletter sign-up…) with a tick, a title and a sentence. Built on BaseModal (native <dialog>: focus trap, inert background,
    Esc-to-close, focus restore). It is an alert dialog, so screen readers
    announce the confirmation as it opens.
  -->
  <BaseModal
    v-model="open"
    role="alertdialog"
    :labelled-by="titleId"
    :aria-describedby="descriptionId"
    close-label="Close"
    max-width-class="max-w-[520px]"
    close-button-class="absolute right-5 top-5 flex size-7 items-center justify-center bg-[#FAF5E9] text-[#27231F] transition hover:bg-[#F3E8CF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C87532]"
    close-icon-class="size-3.5"
  >
    <div class="relative bg-white px-7 pb-7 pt-9 text-center sm:px-12 sm:pb-9">
      <div class="flex justify-center">
        <div class="flex size-[54px] items-center justify-center rounded-full bg-[#008A18]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            class="size-7 text-white"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m5 12 4 4L19 6" />
          </svg>
        </div>
      </div>

      <h2 :id="titleId" class="mt-4 font-display text-[32px] leading-10 text-[#0F0F10]">
        {{ title }}
      </h2>
      <span class="mx-auto mt-3 block h-px w-[98px] bg-[#DFA558]" aria-hidden="true" />
      <p :id="descriptionId" class="mt-4 text-base text-[#373737]">
        {{ description }}
      </p>

      <button
        type="button"
        class="group mt-6 flex h-[42px] w-full items-stretch bg-[#121212] text-white transition hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C87532]"
        @click="open = false"
      >
        <span class="flex flex-1 items-center justify-center text-sm font-medium uppercase">
          Close
        </span>
        <span class="flex w-[42px] items-center justify-center border-l border-white/70" aria-hidden="true">
          <svg
            viewBox="0 0 20 20"
            fill="none"
            class="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            stroke="currentColor"
            stroke-width="1.4"
          >
            <path d="M6 14 14 6M8 6h6v6" />
          </svg>
        </span>
      </button>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
const props = defineProps<{
  /** v-model: `true` opens the dialog */
  modelValue: boolean
  title: string
  description: string
}>()

const titleId = useId()
const descriptionId = useId()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

/** Pass-through v-model so every close path syncs with the parent */
const open = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
})
</script>
