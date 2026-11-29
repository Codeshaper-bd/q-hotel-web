<template>
  <div :class="['promo-bar', { 'promo-bar-solid': solid }]">
    <p class="promo-copy">
      Bookings over 10 nights and more will be applicable for …% discount
    </p>
    <button
      type="button"
      class="promo-close"
      aria-label="Dismiss announcement"
      @click="$emit('dismiss')"
    >
      <svg
        width="11"
        height="11"
        viewBox="0 0 16 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <g clip-path="url(#promo-close-clip)">
          <path
            d="M15.8045 0.195191C15.6795 0.0702103 15.51 0 15.3332 0C15.1564 0 14.9869 0.0702103 14.8619 0.195191L7.99986 7.05719L1.13786 0.195191C1.01284 0.0702103 0.8433 0 0.666524 0C0.489748 0 0.320209 0.0702103 0.195191 0.195191C0.0702103 0.320209 0 0.489748 0 0.666524C0 0.8433 0.0702103 1.01284 0.195191 1.13786L7.05719 7.99986L0.195191 14.8619C0.0702103 14.9869 0 15.1564 0 15.3332C0 15.51 0.0702103 15.6795 0.195191 15.8045C0.320209 15.9295 0.489748 15.9997 0.666524 15.9997C0.8433 15.9997 1.01284 15.9295 1.13786 15.8045L7.99986 8.94252L14.8619 15.8045C14.9869 15.9295 15.1564 15.9997 15.3332 15.9997C15.51 15.9997 15.6795 15.9295 15.8045 15.8045C15.9295 15.6795 15.9997 15.51 15.9997 15.3332C15.9997 15.1564 15.9295 14.9869 15.8045 14.8619L8.94252 7.99986L15.8045 1.13786C15.9295 1.01284 15.9997 0.8433 15.9997 0.666524C15.9997 0.489748 15.9295 0.320209 15.8045 0.195191Z"
            fill="currentColor"
          />
        </g>
        <defs>
          <clipPath id="promo-close-clip">
            <rect width="16" height="16" fill="white" />
          </clipPath>
        </defs>
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  /** True once the header is solid: the bar turns a deeper black than the
   *  header panel, with white copy */
  solid?: boolean;
}>(), {
  solid: false,
});

defineEmits<{ dismiss: [] }>();
</script>

<style scoped>
/* A grid with balanced side columns keeps the copy optically centered while
   the close button sits on the right edge. Height is owned by the header's
   promo-bar-wrap so the dismiss collapse can animate it. */
.promo-bar {
  display: grid;
  grid-template-columns: 3rem 1fr 3rem;
  align-items: center;
  height: 100%;
  overflow: hidden;
  /* Figma glass: 20% white veil over a soft blur of the hero behind it */
  background: rgb(255 255 255 / 0.2);
  -webkit-backdrop-filter: blur(5px);
  backdrop-filter: blur(5px);
  /* Same timing as the header's paper layer, so both change colour together */
  transition:
    background-color var(--duration-slow) ease-in-out,
    backdrop-filter var(--duration-slow) ease-in-out,
    -webkit-backdrop-filter var(--duration-slow) ease-in-out;
}

.promo-bar-solid {
  background: #02050a;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}

.promo-bar-solid .promo-copy,
.promo-bar-solid .promo-close {
  color: #fff;
}

.promo-bar-solid .promo-close {
  background: transparent;
}

.promo-copy {
  grid-column: 2;
  font-size: 16px;
  line-height: 24px;
  color: #0f0f10;
  text-align: center;
  transition: color var(--duration-slow) ease-in-out;
}

.promo-close {
  grid-column: 3;
  display: flex;
  height: 1.5rem;
  width: 1.5rem;
  align-items: center;
  justify-content: center;
  justify-self: end;
  margin-right: 1.5rem;
  background: transparent;
  color: #0f0f10;
  transition:
    color var(--duration-slow) ease-in-out,
    opacity var(--duration-fast) var(--ease-premium);
}

.promo-close:hover {
  opacity: 0.75;
}

.promo-close:active {
  opacity: 0.9;
}

@media (prefers-reduced-motion: reduce) {
  .promo-bar,
  .promo-copy,
  .promo-close {
    transition: none;
  }
}
</style>
