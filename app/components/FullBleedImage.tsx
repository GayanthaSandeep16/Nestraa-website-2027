export default function FullBleedImage() {
  return (
    <section
      className="relative w-full min-h-[70vh] flex items-center overflow-hidden"
      style={{
        backgroundImage: 'url(https://images.unsplash.com/photo-1616225273962-05c320ca73d2?q=80&w=1828&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent" />
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 w-full">
        <div className="max-w-lg">
          <p className="text-brand-gold uppercase tracking-[0.3em] text-xs font-bold mb-4 font-body">
            Our Promise
          </p>
          <h2 className="font-display font-bold text-white text-4xl md:text-6xl leading-tight mb-6">
            From the Highlands<br />
            <span className="text-brand-gold">of Sri Lanka</span>
          </h2>
          <p className="text-white/75 text-base leading-relaxed font-body">
            Every packet carries the story of our land — the misty mountains,
            the red soil, and the hands that harvest with care.
          </p>
        </div>
      </div>
    </section>
  )
}
