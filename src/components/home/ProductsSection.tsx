import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { HomeProduct } from '../../data/home'
import Reveal from '../Reveal'
import SectionTitle from './SectionTitle'
import { ArrowIcon } from './icons'

interface ProductsSectionProps {
  products: HomeProduct[]
  onViewProduct: (slug?: string) => void
  onViewAll: () => void
}

/** Degrees the cylinder turns per second while auto-rotating. */
const SPEED = 14

// Card width per screen size; the cylinder radius is derived from it.
function cardWidthFor(viewport: number) {
  if (viewport < 640) return 190
  if (viewport < 1024) return 220
  return 250
}

export default function ProductsSection({ products, onViewProduct, onViewAll }: ProductsSectionProps) {
  const count = products.length
  const step = 360 / Math.max(count, 1)

  const [cardWidth, setCardWidth] = useState(() => (typeof window === 'undefined' ? 250 : cardWidthFor(window.innerWidth)))
  const cardHeight = Math.round(cardWidth * 1.42)
  // Radius that fits all cards around the circle with a gap between neighbours.
  // (At least 4 positions, so a very short list still forms a proper circle.)
  const radius = Math.round((cardWidth / 2 / Math.tan(Math.PI / Math.max(count, 4))) * 1.18)

  const stageRef = useRef<HTMLDivElement | null>(null)
  const ringRef = useRef<HTMLDivElement | null>(null)
  const shadeRefs = useRef<(HTMLDivElement | null)[]>([])

  // Rotation state lives in refs so the cylinder turns every frame without re-rendering React.
  const angle = useRef(0)
  const velocity = useRef(SPEED)
  const hovering = useRef(false)
  const drag = useRef<{ x: number; angle: number; moved: boolean } | null>(null)

  useEffect(() => {
    const onResize = () => setCardWidth(cardWidthFor(window.innerWidth))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let visible = true
    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
    if (stageRef.current) observer.observe(stageRef.current)

    const render = () => {
      if (ringRef.current) {
        ringRef.current.style.transform = `translateZ(${-radius}px) rotateX(-6deg) rotateY(${angle.current}deg)`
      }
      // Cards facing the viewer stay bright; cards turning away fade into shadow.
      for (let i = 0; i < count; i++) {
        const shade = shadeRefs.current[i]
        if (!shade) continue
        const facing = Math.cos(((i * step + angle.current) * Math.PI) / 180)
        shade.style.opacity = String(((1 - facing) / 2) * 0.9)
      }
    }

    let last = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (visible && !drag.current) {
        // Ease to a stop while hovered, and back up to speed afterwards.
        const goal = hovering.current || reduceMotion ? 0 : SPEED
        velocity.current += (goal - velocity.current) * Math.min(1, dt * 3)
        angle.current -= velocity.current * dt
      }
      if (visible) render()
      frame = requestAnimationFrame(tick)
    }

    render()
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [count, step, radius])

  // Drag (mouse or touch) to spin the cylinder by hand.
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, angle: angle.current, moved: false }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    if (Math.abs(dx) > 4) drag.current.moved = true
    angle.current = drag.current.angle + dx * 0.35
  }
  const endDrag = () => {
    // Keep the drag result briefly so the click that ends a drag does not open a product.
    window.setTimeout(() => (drag.current = null), 0)
  }

  if (count === 0) return null

  return (
    <section className="overflow-hidden bg-forest-900 py-24 md:py-32">
      <SectionTitle
        small="Our Collection"
        title="Available Products"
        description="Freshly ground in small batches from highland-grown ingredients."
      />

      <Reveal>
        <div
          ref={stageRef}
          className="relative mx-auto max-w-7xl cursor-grab touch-pan-y select-none active:cursor-grabbing"
          style={{ height: cardHeight + 120, perspective: 1600 }}
          onMouseEnter={() => (hovering.current = true)}
          onMouseLeave={() => (hovering.current = false)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={() => drag.current && endDrag()}
        >
          {/* Soft glow and floor shadow under the cylinder */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-[40rem] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/10 blur-3xl" />
          <div className="pointer-events-none absolute bottom-6 left-1/2 h-10 w-[36rem] max-w-[90%] -translate-x-1/2 rounded-[100%] bg-black/50 blur-2xl" />

          <div
            ref={ringRef}
            className="absolute left-1/2 top-[60px] will-change-transform"
            style={{ width: cardWidth, height: cardHeight, marginLeft: -cardWidth / 2, transformStyle: 'preserve-3d' }}
          >
            {products.map((product, index) => (
              <div
                key={product.name}
                className="absolute inset-0"
                style={{ transform: `rotateY(${index * step}deg) translateZ(${radius}px)` }}
              >
                <ProductCard
                  product={product}
                  shadeRef={(el) => (shadeRefs.current[index] = el)}
                  onView={() => {
                    if (drag.current?.moved) return
                    onViewProduct(product.slug)
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <div className="mt-6 flex flex-col items-center gap-5 px-6 text-center">
        <p className="text-sm text-white/50">
          <span className="[@media(pointer:fine)]:hidden">Swipe to spin · Tap a product to view it</span>
          <span className="hidden [@media(pointer:fine)]:inline">Drag to spin · Hover to pause · Click a product to view it</span>
        </p>
        <button
          type="button"
          onClick={onViewAll}
          className="group inline-flex items-center gap-2 rounded-full border border-gold/50 px-7 py-3 text-sm font-bold text-gold-light transition hover:bg-gold hover:text-forest-900"
        >
          View All Products
          <ArrowIcon />
        </button>
      </div>
    </section>
  )
}

interface ProductCardProps {
  product: HomeProduct
  onView: () => void
  shadeRef: (el: HTMLDivElement | null) => void
}

function ProductCard({ product, onView, shadeRef }: ProductCardProps) {
  const available = product.tag === 'Available'

  return (
    <button
      type="button"
      onClick={onView}
      aria-label={`View ${product.name}`}
      className="group relative flex h-full w-full flex-col overflow-hidden rounded-[1.5rem] border border-white/10 bg-forest-700 text-left shadow-[0_30px_60px_-25px_rgba(0,0,0,0.8)] transition-colors hover:border-gold/50"
    >
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <img
          src={product.img}
          alt={product.name}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={(e) => {
            // Products without a photo yet show the Nestraa logo instead of a broken image.
            const img = e.currentTarget
            if (img.dataset.fallback) return
            img.dataset.fallback = '1'
            img.src = '/assets/Logo/Nestraa-logo.png'
            img.className = 'h-full w-full object-contain p-10 opacity-60'
          }}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            available ? 'bg-forest-950/85 text-gold-light' : 'bg-white/90 text-forest-900'
          }`}
        >
          {product.tag}
        </span>
      </div>

      <div className="p-4">
        <h3 className="font-serif text-lg leading-tight text-white">{product.name}</h3>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-sm font-bold text-gold">
            {product.wasPrice ? <s className="mr-1.5 text-xs font-normal text-white/50">{product.wasPrice}</s> : null}
            {product.price ?? 'View details'}
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-forest-900">
            <ArrowIcon />
          </span>
        </div>
      </div>

      {/* Darkens the card as it turns away from the viewer */}
      <div ref={shadeRef} className="pointer-events-none absolute inset-0 bg-forest-950" />
    </button>
  )
}
