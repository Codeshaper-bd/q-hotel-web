<template>
  <!-- The original raster remains the SSR/no-JS/reduced-motion fallback.
       Existing SVG strokes enhance the entrance; no new tracing is generated. -->
  <div
    ref="rootRef"
    class="faq-sketch pointer-events-none relative aspect-[1200/1030] w-full"
    aria-hidden="true"
  >
    <img
      ref="fallbackRef"
      src="/images/faq/faq-sketch.webp"
      alt=""
      width="1200"
      height="1030"
      loading="lazy"
      :class="['absolute inset-0 h-full w-full object-contain opacity-60', { invisible: isArmed || isPlaying }]"
    >

    <svg
      v-if="isEnhanced"
      :class="['absolute inset-0 h-full w-full', { invisible: !isPlaying }]"
      viewBox="0 0 1200 1030"
      fill="none"
      focusable="false"
    >
      <defs>
        <image :id="artworkId" href="/images/faq/faq-sketch.webp" width="1200" height="1030" />
        <!-- These rectangles contain only the detached outer trees. The central
             tree overlaps the facade and stays in the untouched building layer. -->
        <mask :id="buildingMaskId" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="1030">
          <rect width="1200" height="1030" fill="white" />
          <rect v-for="tree in trees" :key="tree.id" :x="tree.x" :y="tree.y" :width="tree.width" :height="tree.height" fill="black" />
        </mask>
        <clipPath v-for="tree in trees" :id="tree.id" :key="tree.id" clipPathUnits="userSpaceOnUse">
          <rect :x="tree.x" :y="tree.y" :width="tree.width" :height="tree.height" />
        </clipPath>
        <radialGradient :id="windowGlowId" class="text-gold">
          <stop offset="0" stop-color="currentColor" stop-opacity="0.65" />
          <stop offset="1" stop-color="currentColor" stop-opacity="0" />
        </radialGradient>
      </defs>

      <g ref="artworkRef" opacity="0.6">
        <use :href="`#${artworkId}`" :mask="`url(#${buildingMaskId})`" />
        <g v-for="tree in trees" :key="tree.id" data-sketch-tree>
          <g :clip-path="`url(#${tree.id})`">
            <use :href="`#${artworkId}`" />
          </g>
        </g>
      </g>

      <!-- Coordinates sit inside existing glazing; the artwork is never redrawn. -->
      <g class="text-gold">
        <g v-for="window in windows" :key="`${window.x}-${window.y}`" data-sketch-window opacity="0">
          <rect :x="window.x - 4" :y="window.y - 4" :width="window.width + 8" :height="window.height + 8" :fill="`url(#${windowGlowId})`" />
          <rect :x="window.x" :y="window.y" :width="window.width" :height="window.height" fill="currentColor" fill-opacity="0.65" />
        </g>
      </g>

      <g
        ref="strokesRef"
        stroke="#5a5a5a"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        opacity="0.6"
      />
    </svg>
  </div>
</template>

<script setup lang="ts">
const STROKES_URL = '/images/faq/faq-sketch-strokes.svg'
const SKETCH_OPACITY = 0.6
const uniqueId = useId().replace(/:/g, '')
const artworkId = `faq-artwork-${uniqueId}`
const buildingMaskId = `faq-building-${uniqueId}`
const windowGlowId = `faq-window-${uniqueId}`

// Crops use original 1200 × 1030 artwork coordinates, above the fixed ground line.
const trees = [
  { id: `faq-tree-left-${uniqueId}`, x: 32, y: 704, width: 248, height: 296 },
  { id: `faq-tree-right-${uniqueId}`, x: 976, y: 744, width: 208, height: 256 },
]
const windows = [
  { x: 448, y: 648, width: 8, height: 32 },
  { x: 520, y: 592, width: 8, height: 32 },
  { x: 592, y: 544, width: 8, height: 32 },
  { x: 576, y: 488, width: 8, height: 32 },
  { x: 448, y: 440, width: 8, height: 32 },
  { x: 520, y: 336, width: 8, height: 32 },
  { x: 592, y: 280, width: 8, height: 32 },
  { x: 576, y: 160, width: 8, height: 16 },
]

const rootRef = ref<HTMLElement | null>(null)
const fallbackRef = ref<HTMLImageElement | null>(null)
const artworkRef = ref<SVGGElement | null>(null)
const strokesRef = ref<SVGGElement | null>(null)
const isEnhanced = ref(false)
const isArmed = ref(false)
const isPlaying = ref(false)
const { gsap, createContext, prefersReducedMotion } = useGsap()
const { addCleanup, cleanup } = useAnimationCleanup()

let isDisposed = false
let hasPrepared = false
let hasEntered = false
let syncPlayback: (() => void) | undefined

function showStaticSketch() {
  cleanup()
  syncPlayback = undefined
  isArmed.value = false
  isPlaying.value = false
  isEnhanced.value = false
}

/** Batch short strokes into floor bands, keeping the existing path geometry.
 * This avoids a separate tween and per-frame geometry lookup for every detail. */
function prepareStrokes(source: string, group: SVGGElement) {
  const parsed = new DOMParser().parseFromString(source, 'image/svg+xml')
  if (parsed.querySelector('parsererror')) {
    throw new Error('Invalid sketch stroke asset')
  }

  const fragment = document.createDocumentFragment()
  const bands = new Map<string, { paths: string[]; start: number; duration: number }>()

  for (const sourcePath of parsed.querySelectorAll('path')) {
    const geometry = sourcePath.getAttribute('d')
    if (!geometry) continue

    // Copy geometry only from our static asset, never foreign markup or styles.
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', geometry)
    fragment.append(path)
  }
  group.append(fragment)

  const strokes = Array.from(group.querySelectorAll('path')).map((path) => {
    const bounds = path.getBBox()
    const length = path.getTotalLength()
    const bottom = bounds.y + bounds.height
    const progressUpBuilding = 1 - Math.min(1, Math.max(0, bottom / 1030))
    const isFoliage = bounds.x + bounds.width < 350 || bounds.x > 950
      || (bounds.x > 630 && bounds.y > 680)
    const isStructure = !isFoliage && (bounds.height > 140 || bounds.width > 180)
    const start = isFoliage ? 3.3 : isStructure ? progressUpBuilding * 1.8 : 1.1 + progressUpBuilding * 2.3
    const duration = isStructure ? 1.4 : 0.65

    if (!isStructure) {
      const band = Math.floor(bottom / 80)
      const key = `${isFoliage ? 'foliage' : 'detail'}-${band}`
      const batch = bands.get(key) ?? { paths: [], start, duration }
      batch.paths.push(path.getAttribute('d') ?? '')
      bands.set(key, batch)
      path.remove()
      return undefined
    }

    // Negative dash offset draws a top-to-bottom source path in reverse.
    const first = path.getPointAtLength(0)
    const last = path.getPointAtLength(length)
    return { path, start, duration, offset: first.y < last.y ? -1 : 1 }
  }).filter(stroke => stroke !== undefined)

  for (const band of bands.values()) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', band.paths.join(' '))
    group.append(path)
    strokes.push({ path, start: band.start, duration: band.duration, offset: 1 })
  }

  for (const stroke of strokes) {
    stroke.path.setAttribute('pathLength', '1')
    stroke.path.setAttribute('stroke-dasharray', '1 1')
    stroke.path.setAttribute('stroke-dashoffset', String(stroke.offset))
  }
  return strokes
}

async function prepareDrawing() {
  const root = rootRef.value
  const fallback = fallbackRef.value
  if (!root || !fallback || !gsap || hasPrepared || !isArmed.value || isDisposed || prefersReducedMotion.value) return
  hasPrepared = true

  const controller = new AbortController()
  // Restore the original if a stalled asset request cannot prepare the reveal.
  const timeout = window.setTimeout(showStaticSketch, 8000)
  addCleanup(() => controller.abort())
  addCleanup(() => window.clearTimeout(timeout))

  try {
    // Preparation begins near the viewport, before the lazy image is visible.
    fallback.loading = 'eager'
    const [response] = await Promise.all([
      fetch(STROKES_URL, { signal: controller.signal }),
      fallback.decode(),
    ])
    if (!response.ok) throw new Error('Unable to load sketch strokes')
    const source = await response.text()
    window.clearTimeout(timeout)
    if (isDisposed || !isArmed.value || prefersReducedMotion.value) return
    // A fast scroll past the section should leave the finished original visible.
    if (root.getBoundingClientRect().bottom <= 0) {
      showStaticSketch()
      return
    }

    isEnhanced.value = true
    await nextTick()
    const artwork = artworkRef.value
    const group = strokesRef.value
    if (!artwork || !group || isDisposed || !isArmed.value || prefersReducedMotion.value) return
    const strokes = prepareStrokes(source, group)
    if (strokes.length === 0) throw new Error('Empty sketch stroke asset')

    const context = createContext(() => {
      // Runtime transform/opacity and SVG dash attributes belong to GSAP;
      // layout and colors stay in Tailwind/the original artwork.
      gsap.set(artwork, { opacity: 0 })
      const drawing = gsap.timeline({ paused: true })
      drawing.fromTo(root, { y: 10, opacity: 0.7 }, { y: 0, opacity: 1, duration: 1, ease: 'power2.out', clearProps: 'transform,opacity' }, 0)

      for (const stroke of strokes) {
        drawing.to(stroke.path, {
          attr: { 'stroke-dashoffset': 0 },
          duration: stroke.duration,
          ease: 'power1.inOut',
        }, stroke.start)
      }
      drawing.to(artwork, { opacity: SKETCH_OPACITY, duration: 0.9, ease: 'power1.inOut' }, 4)
      drawing.to(group, { opacity: 0, duration: 0.9, ease: 'power1.inOut' }, 4)
      drawing.to(root.querySelectorAll('[data-sketch-window]'), {
        opacity: 0.28,
        duration: 1.2,
        stagger: 0.16,
        ease: 'sine.inOut',
      }, 4.6)

      const treeMotion = gsap.timeline({ paused: true, repeat: -1, yoyo: true })
      root.querySelectorAll<SVGGElement>('[data-sketch-tree]').forEach((tree, index) => {
        const crop = trees[index]
        if (!crop) return
        treeMotion.to(tree, {
          rotation: index === 0 ? 0.22 : -0.18,
          svgOrigin: `${crop.x + crop.width / 2} ${crop.y + crop.height}`,
          duration: index === 0 ? 4.8 : 5.6,
          ease: 'sine.inOut',
        }, 0)
      })

      let isVisible = false
      let hasSettled = false
      const updatePlayback = () => {
        const canPlay = hasEntered && isVisible && !document.hidden
        drawing.paused(!canPlay)
        treeMotion.paused(!canPlay || !hasSettled)
      }
      syncPlayback = updatePlayback
      drawing.call(() => {
        hasSettled = true
        updatePlayback()
      }, undefined, 4.9)
      const observer = new IntersectionObserver(([entry]) => {
        isVisible = entry?.isIntersecting ?? false
        updatePlayback()
      })
      observer.observe(root)
      document.addEventListener('visibilitychange', updatePlayback)
      addCleanup(() => {
        observer.disconnect()
        document.removeEventListener('visibilitychange', updatePlayback)
      })
      updatePlayback()
    }, root)

    if (context) {
      addCleanup(() => context.revert())
      isPlaying.value = true
    }
  }
  catch {
    showStaticSketch()
  }
}

onMounted(() => {
  const root = rootRef.value
  if (!root || !gsap || prefersReducedMotion.value) return
  // Arm only while below the screen. If SSR/restored scroll already exposed
  // the finished image, keep it visible instead of erasing it to start a draw.
  if (root.getBoundingClientRect().top < window.innerHeight) return
  isArmed.value = true

  const preparationObserver = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    preparationObserver.disconnect()
    void prepareDrawing()
  }, { rootMargin: '100% 0px' })
  preparationObserver.observe(root)
  addCleanup(() => preparationObserver.disconnect())

  // Reuse the project's scroll-position helper: it handles pin spacers above
  // this section. Playback starts only when the sketch reaches the screen.
  addCleanup(whenReached(root, (isPastViewport) => {
    if (isPastViewport) {
      showStaticSketch()
      return
    }
    hasEntered = true
    void prepareDrawing()
    syncPlayback?.()
  }, 0))
})

watch(prefersReducedMotion, (isReduced) => {
  if (!isReduced) return
  showStaticSketch()
})

onBeforeUnmount(() => {
  isDisposed = true
})
</script>
