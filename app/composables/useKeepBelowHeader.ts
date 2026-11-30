/** Breathing room between the header's foot and a nudged popover */
const HEADER_GAP_PX = 8

/**
 * Keeps an upward-opening popover wholly below the fixed header: when there is
 * not enough room above its trigger, it is nudged down just far enough, via the
 * `--popover-shift` custom property (consumed by the owner's CSS). Re-measured
 * on scroll, resize and whenever the popover changes size.
 */
export const useKeepBelowHeader = (
  root: Ref<HTMLElement | null>,
  /** Changes whenever a popover opens or closes */
  openKey: Ref<string | null>,
  isEnabled: () => boolean,
) => {
  let popover: HTMLElement | null = null
  let observer: ResizeObserver | undefined

  function place() {
    if (!popover) {
      return
    }

    // Measure from the natural position, not the previously nudged one
    popover.style.setProperty('--popover-shift', '0px')
    // The rendered height, which includes the promo bar while it is showing
    // (--header-height is a calc() then, so it cannot be read as a number)
    const headerHeight = document.querySelector('header')?.offsetHeight ?? readHeaderHeight()
    const overlap = headerHeight + HEADER_GAP_PX - popover.getBoundingClientRect().top
    popover.style.setProperty('--popover-shift', `${Math.max(0, overlap)}px`)
  }

  function release() {
    observer?.disconnect()
    window.removeEventListener('scroll', place)
    window.removeEventListener('resize', place)
    popover?.style.removeProperty('--popover-shift')
    popover = null
  }

  watch([openKey, isEnabled], async () => {
    release()
    await nextTick()

    popover = openKey.value && isEnabled()
      ? root.value?.querySelector<HTMLElement>('[role="dialog"]') ?? null
      : null
    if (!popover) {
      return
    }

    observer = new ResizeObserver(place)
    observer.observe(popover)
    window.addEventListener('scroll', place, { passive: true })
    window.addEventListener('resize', place, { passive: true })
    place()
  })

  onBeforeUnmount(release)
}
