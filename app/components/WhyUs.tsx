interface Feature { icon: string; title: string; desc: string }

const features: Feature[] = [
  { icon: '🌿', title: 'Pure & Natural',       desc: 'No artificial colours, preservatives, or additives. Just pure spice.' },
  { icon: '🏔️', title: 'Highland Origin',       desc: "Sourced from Haldummulla — one of Sri Lanka's most fertile spice regions." },
  { icon: '📦', title: 'Export Quality',        desc: 'Packed to international standards for freshness and shelf life.' },
  { icon: '🤝', title: 'Direct from the Farm',  desc: 'Working closely with local farmers — fair trade, full traceability.' },
]

export default function WhyUs() {
  return (
    <section id="why-us" className="bg-brand-cream py-28 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-16">
          <p className="text-brand-gold uppercase tracking-[0.3em] text-xs font-bold mb-3 font-body">Our Difference</p>
          <h2 className="section-title">Why Nestraa?</h2>
          <span className="gold-bar" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {features.map(f => (
            <div key={f.title} className="group">
              <div className="text-4xl mb-5 group-hover:scale-110 transition-transform inline-block">{f.icon}</div>
              <h3 className="font-display font-bold text-xl text-brand-green-dark mb-3">{f.title}</h3>
              <p className="text-gray-500 text-sm font-body leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
