import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export default defineNuxtPlugin(() => {
  gsap.registerPlugin(ScrollTrigger)

  // A pinned section measures where it starts only on refresh. If the page's
  // height changes afterwards (content arriving late, a panel expanding), it
  // would pin over the section above, so measure again once the height settles.
  let measuredHeight = 0
  let settleTimer: ReturnType<typeof setTimeout> | undefined

  ScrollTrigger.addEventListener('refresh', () => {
    measuredHeight = document.body.offsetHeight
  })
  new ResizeObserver(() => {
    clearTimeout(settleTimer)
    settleTimer = setTimeout(() => {
      if (document.body.offsetHeight !== measuredHeight) {
        // `true` waits for any scroll in progress to end
        ScrollTrigger.refresh(true)
      }
    }, 200)
  }).observe(document.body)

  return {
    provide: {
      gsap,
      ScrollTrigger
    }
  }
})
