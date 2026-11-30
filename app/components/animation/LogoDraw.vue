<template>
  <!--
    The Q brand mark drawing itself once: outline first, then the fill blooms.
    Decorative. Renders solid without JS / under reduced motion. Size and
    colour come from the parent (the mark uses currentColor).
  -->
  <svg ref="rootRef" viewBox="0 0 51 50" fill="none" aria-hidden="true">
    <g ref="strokeRef">
      <path
        v-for="(markPath, index) in qHotelLogoPaths"
        :key="`stroke-${index}`"
        :d="markPath"
        stroke="currentColor"
        stroke-width="0.6"
        pathLength="1"
        stroke-dasharray="1"
        stroke-dashoffset="0"
      />
    </g>
    <g ref="fillRef">
      <path
        v-for="(markPath, index) in qHotelLogoPaths"
        :key="`fill-${index}`"
        :d="markPath"
        fill="currentColor"
      />
    </g>
  </svg>
</template>

<script setup lang="ts">
const rootRef = ref<SVGSVGElement | null>(null)
const strokeRef = ref<SVGGElement | null>(null)
const fillRef = ref<SVGGElement | null>(null)

const { gsap, createContext, prefersReducedMotion } = useGsap()
const isPreloaderComplete = useState('preloader-complete', () => false)

let cancelWatch: (() => void) | undefined

onMounted(() => {
  const root = rootRef.value
  const stroke = strokeRef.value
  const fill = fillRef.value
  if (!root || !stroke || !fill || !gsap || prefersReducedMotion.value) {
    return
  }

  const strokePaths = stroke.querySelectorAll('path')
  let timeline: gsap.core.Timeline | undefined

  createContext(() => {
    gsap.set(strokePaths, { attr: { 'stroke-dashoffset': 1 } })
    gsap.set(fill, { opacity: 0 })

    timeline = gsap
      .timeline({ paused: true })
      .to(strokePaths, {
        attr: { 'stroke-dashoffset': 0 },
        duration: 0.9,
        stagger: 0.08,
        ease: 'power2.inOut',
      })
      .to(fill, { opacity: 1, duration: 0.45, ease: 'power2.out' }, '-=0.35')
      .to(stroke, { opacity: 0, duration: 0.3 }, '<0.15')
  }, root)

  // Waits for the preloader to open, then for the mark to be on screen
  const arm = () => {
    cancelWatch = whenReached(root, (isPastViewport) => {
      if (isPastViewport) {
        timeline?.progress(1)
        return
      }
      timeline?.play()
    }, 0.05)
  }

  if (isPreloaderComplete.value) {
    arm()
    return
  }

  const stopWaiting = watch(isPreloaderComplete, (isComplete) => {
    if (isComplete) {
      stopWaiting()
      arm()
    }
  })
})

onBeforeUnmount(() => {
  cancelWatch?.()
})
</script>
