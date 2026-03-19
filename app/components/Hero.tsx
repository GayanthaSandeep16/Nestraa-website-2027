export default function Hero() {
  return (
    <section
      id="home"
      className="relative w-full min-h-screen flex items-end pb-20 overflow-hidden"
      style={{
        backgroundImage: 'url(https://images.unsplash.com/photo-1553267574-277716d448fb?q=80&w=1756&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Dark gradient overlay — stronger at bottom where text sits */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 w-full">
        <p className="text-brand-gold uppercase tracking-[0.35em] text-xs font-bold mb-4 font-body">
          Pure Ceylon Spices
        </p>
        <h1 className="font-display font-bold text-white leading-[1.05] mb-6"
          style={{ fontSize: 'clamp(3rem, 8vw, 7rem)' }}>
          The Finest Spices<br />
          <span className="text-brand-gold">from the Heart</span><br />
          of Ceylon
        </h1>
        <p className="text-white/75 text-lg max-w-xl mb-10 font-body leading-relaxed">
          Grown in the misty highlands of Haldummulla. Harvested with care. Delivered pure.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <a href="#spices"
            className="bg-brand-gold text-brand-green-dark font-bold px-8 py-3.5 rounded-md hover:bg-yellow-300 transition-colors text-sm tracking-wide text-center">
            Explore Our Spices
          </a>
          <a href="#contact"
            className="border border-white/60 text-white px-8 py-3.5 rounded-md hover:bg-white/10 transition-colors text-sm tracking-wide text-center">
            Get in Touch
          </a>
        </div>
      </div>

      {/* Bottom wave into next section */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
        <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path d="M0 80L1440 80L1440 40C1100 80 800 10 500 40C300 60 150 20 0 40Z" fill="#fdf6ec" />
        </svg>
      </div>
    </section>
  )
}
