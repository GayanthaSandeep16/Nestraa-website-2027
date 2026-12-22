import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { setScrollLocked } from '../../lib/smoothScroll'
import { ProductImage } from './parts'

interface ProductGalleryProps {
  images: string[]
  alt: string
}

const ZOOM = 2.2

// E-commerce style gallery: thumbnail rail, a raised main photo that magnifies under
// the mouse, swipe and arrows to change photo, and a full-screen view on click.
export default function ProductGallery({ images, alt }: ProductGalleryProps) {
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState<{ x: number; y: number }>()
  const [fullScreen, setFullScreen] = useState(false)
  const swipeStart = useRef<number>()

  const count = images.length
  const go = (step: number) => setIndex((current) => (current + step + count) % count)
  const current = images[index]

  // Magnify only for a mouse; touch screens swipe instead.
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    setZoom({ x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 })
  }
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') swipeStart.current = e.clientX
  }
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const start = swipeStart.current
    swipeStart.current = undefined
    if (start === undefined || count < 2) return
    const delta = e.clientX - start
    if (Math.abs(delta) > 40) go(delta < 0 ? 1 : -1)
  }

  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      {count > 1 ? (
        <div className="flex gap-3 overflow-x-auto pb-1 md:max-h-[560px] md:flex-col md:overflow-y-auto md:overflow-x-visible md:pb-0 md:pr-1">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-white transition duration-300 ${
                i === index
                  ? '-translate-y-0.5 ring-2 ring-gold shadow-[0_14px_30px_-12px_rgba(184,134,11,0.55)]'
                  : 'opacity-70 ring-1 ring-forest-900/10 hover:-translate-y-0.5 hover:opacity-100 hover:shadow-[0_14px_30px_-14px_rgba(6,47,34,0.45)]'
              }`}
            >
              <ProductImage src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      {/* Raised main photo */}
      <div className="relative min-w-0 flex-1">
        <div className="pointer-events-none absolute -inset-6 -z-10 rounded-[3rem] bg-[radial-gradient(ellipse_at_center,_rgba(212,160,23,0.28),_transparent_65%)] blur-2xl" />
        <div
          className="group relative aspect-square cursor-zoom-in touch-pan-y overflow-hidden rounded-[2rem] bg-white shadow-[0_45px_90px_-35px_rgba(6,47,34,0.55),0_16px_32px_-16px_rgba(6,47,34,0.25)] ring-1 ring-forest-900/5 transition duration-500 hover:-translate-y-1.5 hover:shadow-[0_65px_110px_-35px_rgba(6,47,34,0.6),0_25px_50px_-20px_rgba(184,134,11,0.3)]"
          onPointerMove={onMove}
          onPointerLeave={() => setZoom(undefined)}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onClick={() => setFullScreen(true)}
        >
          <ProductImage
            key={current}
            src={current}
            alt={alt}
            eager
            className="h-full w-full animate-fade-up object-cover transition-transform duration-200 ease-out [animation-duration:0.35s]"
          />
          {/* Zoomed copy follows the mouse */}
          {zoom ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden bg-no-repeat md:block"
              style={{
                backgroundImage: `url("${current}")`,
                backgroundSize: `${ZOOM * 100}%`,
                backgroundPosition: `${zoom.x}% ${zoom.y}%`
              }}
            />
          ) : null}

          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/10 to-transparent" />
          <span className="pointer-events-none absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-forest-950/80 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur transition group-hover:opacity-0">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5M11 8v6M8 11h6" />
            </svg>
            <span className="hidden md:inline">Hover to zoom</span>
            <span className="md:hidden">Tap to enlarge</span>
          </span>

          {count > 1 ? (
            <>
              <ArrowButton direction="prev" onClick={() => go(-1)} />
              <ArrowButton direction="next" onClick={() => go(1)} />
              <span className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-forest-950/80 px-3 py-1 text-xs font-semibold text-white/85 backdrop-blur">
                {index + 1} / {count}
              </span>
            </>
          ) : null}
        </div>
      </div>

      {fullScreen ? (
        <Lightbox images={images} index={index} alt={alt} onChange={setIndex} onClose={() => setFullScreen(false)} />
      ) : null}
    </div>
  )
}

function ArrowButton({ direction, onClick, large = false }: { direction: 'prev' | 'next'; onClick: () => void; large?: boolean }) {
  return (
    <button
      type="button"
      aria-label={direction === 'prev' ? 'Previous photo' : 'Next photo'}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      onPointerDown={(e) => e.stopPropagation()}
      className={`absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-forest-900 shadow-xl transition hover:scale-105 hover:bg-gold ${
        direction === 'prev' ? 'left-3' : 'right-3'
      } ${large ? 'h-12 w-12' : 'h-11 w-11 md:opacity-0 md:group-hover:opacity-100'}`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d={direction === 'prev' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
      </svg>
    </button>
  )
}

function Lightbox({ images, index, alt, onChange, onClose }: {
  images: string[]
  index: number
  alt: string
  onChange: (index: number) => void
  onClose: () => void
}) {
  const count = images.length

  useEffect(() => {
    setScrollLocked(true)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onChange((index + 1) % count)
      if (e.key === 'ArrowLeft') onChange((index - 1 + count) % count)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      setScrollLocked(false)
      window.removeEventListener('keydown', onKey)
    }
  }, [index, count, onChange, onClose])

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${alt} photos`}
      data-lenis-prevent
      className="fixed inset-0 z-[100] flex flex-col bg-forest-950/95 backdrop-blur-sm animate-fade-up [animation-duration:0.3s]"
      onClick={onClose}
    >
      <div className="flex items-center justify-between px-5 py-4 text-sm text-white/70">
        <span>
          {index + 1} / {count}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photos"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-forest-900 shadow-xl transition hover:bg-gold"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20">
        <img
          key={images[index]}
          src={images[index]}
          alt={alt}
          onClick={(e) => e.stopPropagation()}
          className="max-h-full max-w-full animate-fade-up rounded-2xl object-contain shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] [animation-duration:0.3s]"
        />
        {count > 1 ? (
          <>
            <ArrowButton direction="prev" large onClick={() => onChange((index - 1 + count) % count)} />
            <ArrowButton direction="next" large onClick={() => onChange((index + 1) % count)} />
          </>
        ) : null}
      </div>

      {count > 1 ? (
        <div className="flex justify-center gap-2 overflow-x-auto px-4 py-4" onClick={(e) => e.stopPropagation()}>
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => onChange(i)}
              aria-label={`Show photo ${i + 1}`}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl transition ${i === index ? 'ring-2 ring-gold' : 'opacity-50 hover:opacity-100'}`}
            >
              <ProductImage src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>,
    document.body
  )
}
