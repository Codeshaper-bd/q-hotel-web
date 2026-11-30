/**
 * The hero's headline entrance for any section title: words rise one by one
 * through their own masks. The words wait hidden until BOTH the preloader has
 * opened and the title is genuinely on screen (scroll-position based, see
 * whenReached, so a fast scroll past it still reveals it). Plays once.
 * Skipped entirely under reduced motion (the title just renders).
 */
interface WordRevealTiming {
  /** Seconds each word takes to rise */
  duration: number
  /** Seconds between neighbouring words */
  stagger: number
  /** Seconds after the first word starts rising before the section's content is released */
  lead: number
}

const DEFAULT_TIMING: WordRevealTiming = { duration: 1.3, stagger: 0.14, lead: 0.85 }
/** Quicker, tighter sequence for pages where content should follow almost at once */
const BRISK_TIMING: WordRevealTiming = { duration: 0.9, stagger: 0.06, lead: 0.25 }

export const useWordReveal = (
  target: Ref<HTMLElement | null>,
  options: { isBrisk?: boolean } = {},
) => {
  const timing = options.isBrisk ? BRISK_TIMING : DEFAULT_TIMING
  const { gsap, prefersReducedMotion } = useGsap()
  const isPreloaderComplete = useState('preloader-complete', () => false)

  let cancelWatch: (() => void) | undefined
  let tween: gsap.core.Tween | undefined
  let signalTimer: gsap.core.Tween | undefined

  onMounted(() => {
    const element = target.value
    if (!element || !gsap || prefersReducedMotion.value) {
      return
    }

    const words = splitIntoWords(element, true)
    gsap.set(words, { yPercent: 110, autoAlpha: 0 })

    // Lets the section's content (FadeReveal) follow the title in sequence
    const markTitleLanded = registerSectionTitle(element)

    const play = () => {
      // Content starts while the last words are still settling, so the two
      // overlap into one continuous motion rather than a hard hand-off
      signalTimer = gsap.delayedCall(timing.lead, () => markTitleLanded?.())
      tween = gsap.to(words, {
        yPercent: 0,
        autoAlpha: 1,
        duration: timing.duration,
        stagger: timing.stagger,
        ease: 'power3.out',
      })
    }

    // Fires once the title's top is well inside the viewport. If the visitor
    // scrolled straight past it, the title is simply shown, never left hidden.
    const arm = () => {
      cancelWatch = whenReached(element, (isPastViewport) => {
        if (isPastViewport) {
          gsap.set(words, { yPercent: 0, autoAlpha: 1, clearProps: 'transform,opacity,visibility' })
          markTitleLanded?.()
          return
        }
        play()
      }, options.isBrisk ? 0.08 : 0.15)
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
    tween?.kill()
    signalTimer?.kill()
  })
}
