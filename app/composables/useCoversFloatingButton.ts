/** Distance from the viewport's foot that the floating WhatsApp button occupies */
const BUTTON_ZONE_PX = 96

/**
 * Hides the floating WhatsApp button while a screen-tall hero (and its booking
 * bar) reaches into the button's corner. Starts hidden, from setup, so a
 * server render never flashes the button over the hero.
 */
export const useCoversFloatingButton = (
  hero: Ref<HTMLElement | null>,
  /** Whether this hero fills the screen at all */
  isEnabled: Ref<boolean> | boolean = true,
) => {
  const isCovered = useState('home-hero-in-view', () => false)
  isCovered.value = unref(isEnabled)

  function sync() {
    const element = hero.value
    isCovered.value = !!element
      && unref(isEnabled)
      && element.getBoundingClientRect().bottom > window.innerHeight - BUTTON_ZONE_PX
  }

  onMounted(() => {
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync, { passive: true })
    sync()
  })

  watch(() => unref(isEnabled), sync, { flush: 'post' })

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', sync)
    window.removeEventListener('resize', sync)
    isCovered.value = false
  })
}
