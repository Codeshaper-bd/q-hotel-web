import type Lenis from 'lenis'
import type { Ref } from 'vue'

/** Freeze the page without changing its width (the root reserves its scrollbar gutter). */
export function usePickerScrollLock(scrollContainer?: Ref<HTMLElement | null>) {
  const lenis = useNuxtApp().$lenis as Lenis | undefined
  let locked = false
  let addedScrollLock = false
  let stoppedLenis = false

  function preventPageScroll(event: WheelEvent | TouchEvent) {
    if (event.ctrlKey) return
    if (event.target instanceof Node && scrollContainer?.value?.contains(event.target)) return
    if (event.cancelable) event.preventDefault()
  }

  function lockPageScroll() {
    if (locked) return
    locked = true
    addedScrollLock = !document.documentElement.classList.contains('overflow-hidden')
    if (addedScrollLock) document.documentElement.classList.add('overflow-hidden')
    stoppedLenis = !!lenis && !lenis.isStopped
    if (stoppedLenis) lenis?.stop()
    document.addEventListener('wheel', preventPageScroll, { passive: false })
    document.addEventListener('touchmove', preventPageScroll, { passive: false })
  }

  function unlockPageScroll() {
    if (!locked) return
    document.removeEventListener('wheel', preventPageScroll)
    document.removeEventListener('touchmove', preventPageScroll)
    if (addedScrollLock) document.documentElement.classList.remove('overflow-hidden')
    if (stoppedLenis) lenis?.start()
    locked = false
    addedScrollLock = false
    stoppedLenis = false
  }

  onBeforeUnmount(unlockPageScroll)
  return { lockPageScroll, unlockPageScroll }
}
