import Lenis from 'lenis'

let lenis: Lenis | null = null

// Starts eased, inertia-style scrolling for mouse wheels and trackpads.
// Touch devices keep their native scrolling, which already feels smooth.
export function initSmoothScroll() {
  if (typeof window === 'undefined' || lenis) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    wheelMultiplier: 0.9,
    smoothWheel: true
  })

  const raf = (time: number) => {
    lenis?.raf(time)
    requestAnimationFrame(raf)
  }
  requestAnimationFrame(raf)
}

// Stops the page scrolling behind popups and dialogs.
export function setScrollLocked(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop()
    else lenis.start()
  }
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

export function scrollToTop(immediate = true) {
  if (lenis) {
    lenis.scrollTo(0, { immediate })
  } else {
    window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' })
  }
}

export function scrollToElement(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) {
    lenis.scrollTo(el, { offset: -96 })
  } else {
    el.scrollIntoView({ behavior: 'smooth' })
  }
}
