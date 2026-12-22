import { useEffect, useState } from 'react'
import { setScrollLocked } from '../../lib/smoothScroll'
import { isSafeUrl } from '../../../convex/lib/url'

interface PromoPopupProps {
  promo: { enabled: boolean; imageUrl?: string; title?: string; linkUrl?: string }
}

// Remembers for this browser tab that the visitor closed this image, so it does not keep reappearing.
const DISMISSED_KEY = 'nestraa-promo-dismissed'

function wasDismissed(imageUrl: string) {
  try {
    return sessionStorage.getItem(DISMISSED_KEY) === imageUrl
  } catch {
    return false
  }
}

// Square startup promotion shown when a visitor arrives on the home page.
// Turned on/off and uploaded from the admin dashboard (Home Page → Startup promotion).
export default function PromoPopup({ promo }: PromoPopupProps) {
  const imageUrl = promo.enabled ? promo.imageUrl : undefined
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!imageUrl || wasDismissed(imageUrl)) {
      setOpen(false)
      return
    }
    // Small delay so the page appears first, then the promotion.
    const timer = window.setTimeout(() => setOpen(true), 900)
    return () => window.clearTimeout(timer)
  }, [imageUrl])

  useEffect(() => {
    if (!open) return
    setScrollLocked(true)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => {
      setScrollLocked(false)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const close = () => {
    setOpen(false)
    try {
      if (imageUrl) sessionStorage.setItem(DISMISSED_KEY, imageUrl)
    } catch {
      // ignore
    }
  }

  if (!open || !imageUrl) return null

  const image = (
    <img
      src={imageUrl}
      alt={promo.title || 'Nestraa promotion'}
      className="aspect-square w-full rounded-[1.5rem] object-cover"
    />
  )

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={promo.title || 'Promotion'}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-forest-950/80 p-5 animate-fade-up [animation-duration:0.4s]"
      onClick={close}
    >
      <div className="relative w-full max-w-[min(92vw,520px)]" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={close}
          aria-label="Close promotion"
          className="absolute -right-3 -top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-forest-900 shadow-xl transition hover:scale-105 hover:bg-gold"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="overflow-hidden rounded-[1.75rem] border border-white/15 bg-forest-900 p-2 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)]">
          {promo.linkUrl && isSafeUrl(promo.linkUrl) ? (
            <a href={promo.linkUrl} onClick={close} aria-label={promo.title || 'Open promotion'}>
              {image}
            </a>
          ) : (
            image
          )}
        </div>

        <div className="mt-4 flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-between sm:text-left">
          {promo.title ? <p className="font-serif text-xl text-white">{promo.title}</p> : <span />}
          <button
            type="button"
            onClick={close}
            className="rounded-full border border-white/25 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Continue to website
          </button>
        </div>
      </div>
    </div>
  )
}
