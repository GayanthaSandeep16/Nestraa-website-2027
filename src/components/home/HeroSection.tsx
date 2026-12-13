import { useEffect, useState } from 'react'
import { heroHighlights, heroLogo, heroVideo } from '../../data/home'
import { ArrowIcon, CheckIcon } from './icons'

interface HeroSectionProps {
  onExplore: () => void
  onShop: () => void
}

export default function HeroSection({ onExplore, onShop }: HeroSectionProps) {
  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-[linear-gradient(180deg,_#061a12_0%,_#03110a_100%)]">
      <HeroVideo />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,_rgba(212,160,23,0.22),_transparent_50%)]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-forest-950/85 via-forest-950/45 to-forest-950/20" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-transparent to-forest-950" />
      <div className="bg-grain pointer-events-none absolute inset-0 -z-10 opacity-[0.06] mix-blend-overlay" />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-6 pb-20 pt-32 lg:grid-cols-[1.4fr_1fr] lg:pt-36">
        <div>
          <img
            src={heroLogo}
            alt="Haldummulla Spices"
            width={2192}
            height={687}
            className="h-auto w-52 animate-fade-up drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)] sm:w-60 md:w-64"
          />

          <p className="mt-7 animate-fade-up font-serif text-xl italic text-gold-light [animation-delay:80ms] md:text-2xl">
            Pure by Nature, Perfect by Nestraa.
          </p>

          <h1 className="mt-4 animate-fade-up font-serif text-[2.6rem] font-medium leading-[1.08] tracking-tight [animation-delay:160ms] sm:text-6xl lg:text-[4.25rem]">
            Authentic Sri Lankan Spices, Herbs and <span className="italic text-gold">Natural Goodness</span>
          </h1>

          <p className="mt-7 max-w-2xl animate-fade-up text-base leading-8 text-white/70 [animation-delay:240ms] md:text-lg">
            Discover the true essence of Sri Lanka with Nestraa. From the beautiful highlands of Haldummulla, we bring
            you carefully selected spices, traditional herbal products, and natural food products, prepared with a
            commitment to quality, freshness, and authentic flavour.
          </p>

          <div className="mt-9 flex animate-fade-up flex-col gap-3 [animation-delay:320ms] sm:flex-row">
            <button
              type="button"
              onClick={onExplore}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-gold px-8 py-3.5 text-sm font-bold text-forest-950 shadow-[0_10px_30px_rgba(212,160,23,0.35)] transition hover:bg-gold-light"
            >
              Explore Products
              <ArrowIcon />
            </button>
            <button
              type="button"
              onClick={onShop}
              className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/5 px-8 py-3.5 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10"
            >
              Shop Collection
            </button>
          </div>
        </div>

        {/* Origin card */}
        <div className="animate-fade-up rounded-[2rem] border border-white/10 bg-forest-950/70 p-8 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)] [animation-delay:400ms] md:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">Our Origin</p>
          <h2 className="mt-3 font-serif text-3xl leading-snug text-white">Crafted in Haldummulla, Uva Province.</h2>
          <p className="mt-3 text-sm leading-7 text-white/65">
            Manufacturing premium spices, herbal products, and natural foods with the goodness of nature for your kitchen.
          </p>

          <ul className="mt-6 space-y-3 border-t border-white/10 pt-6 text-sm text-white/80">
            {heroHighlights.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
                  <CheckIcon />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <p className="mt-7 rounded-2xl bg-gold/10 px-5 py-4 font-serif text-lg italic leading-snug text-gold-light">
            Experience the richness of nature in every pack.
          </p>
        </div>
      </div>
    </section>
  )
}

// Background video for the hero. The poster frame shows instantly, then the
// small self-hosted video (a lighter file on phones) starts straight away and
// fades in over it once it can play.
function HeroVideo() {
  const [src, setSrc] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion || connection?.saveData) return

    setSrc(window.innerWidth < 768 ? heroVideo.mobile : heroVideo.desktop)
  }, [])

  return (
    <>
      <img
        src={heroVideo.poster}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 -z-20 h-full w-full object-cover opacity-40"
      />
      {src ? (
        <video
          className={`absolute inset-0 -z-20 h-full w-full object-cover transition-opacity duration-1000 ${
            ready ? 'opacity-40' : 'opacity-0'
          }`}
          src={src}
          poster={heroVideo.poster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onCanPlay={() => setReady(true)}
        />
      ) : null}
    </>
  )
}
