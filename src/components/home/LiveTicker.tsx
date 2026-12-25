import { liveItems as defaultItems } from '../../data/home'

interface LiveTickerProps {
  /** Items from the admin dashboard; the built-in list is used while they load. */
  items?: string[]
}

export default function LiveTicker({ items }: LiveTickerProps) {
  const liveItems = items && items.length > 0 ? items : defaultItems

  // Repeat short lists so one copy is wider than the screen and the loop stays seamless.
  const copy: string[] = []
  while (copy.length < 10) copy.push(...liveItems)

  // Time grows with the text, so long messages don't scroll faster. Raise 0.25 to slow it down.
  const seconds = copy.join('').length * 0.25

  return (
    <section id="live-strip" className="border-y border-white/5 bg-forest-950 py-4">
      <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
        <div style={{ animationDuration: `${seconds}s` }} className="animate-marquee flex w-max gap-10 whitespace-nowrap text-sm font-medium tracking-[0.18em] text-white/80">
          {[...copy, ...copy].map((item, index) => (
            <span key={index} className="inline-flex items-center gap-3">
              <span className="text-gold">✦</span> {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
