export default function Intro() {
  return (
    <section className="bg-brand-cream py-24 px-6 text-center">
      <div className="max-w-2xl mx-auto">
        <p className="text-brand-gold uppercase tracking-[0.3em] text-xs font-bold mb-4 font-body">
          Who We Are
        </p>
        <h2 className="font-display text-4xl md:text-5xl font-bold text-brand-green-dark leading-tight mb-6">
          Good Spices.<br />Made Honest.
        </h2>
        <span className="gold-bar mx-auto" />
        <p className="text-gray-600 text-lg leading-relaxed font-body mt-6">
          At Nestraa, we source, dry, and grind the finest spices from the highlands of
          Haldummulla, Sri Lanka — preserving every bit of natural aroma, colour, and
          potency from farm to your kitchen.
        </p>
        <a href="#spices" className="inline-block mt-10 text-brand-green font-bold text-sm tracking-widest uppercase border-b-2 border-brand-gold pb-0.5 hover:text-brand-gold transition-colors font-body">
          See Our Spices →
        </a>
      </div>
    </section>
  )
}
