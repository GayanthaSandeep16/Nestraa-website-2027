interface Spice { emoji: string; name: string; desc: string }

const spices: Spice[] = [
  { emoji: '🌿', name: 'Turmeric Powder',      desc: 'Rich golden colour, earthy aroma, anti-inflammatory properties.' },
  { emoji: '🍛', name: 'Roasted Curry Powder', desc: 'Deep-roasted signature blend for authentic Sri Lankan flavour.' },
  { emoji: '🫚', name: 'Ginger Powder',        desc: 'Warm and pungent — perfect for cooking and wellness teas.' },
  { emoji: '🫙', name: 'Pepper Powder',        desc: 'Bold and sharp, ground from the finest Ceylon black pepper.' },
  { emoji: '🧄', name: 'Garlic Powder',        desc: 'Pure, intense garlic — no fillers, no additives.' },
  { emoji: '🌱', name: 'Heen Bovitiya Powder', desc: 'A rare traditional herb cherished in Ayurvedic cuisine.' },
  { emoji: '🌶️', name: 'Chili Powder',         desc: 'Vibrant red, fiery heat — naturally sun-dried and freshly ground.' },
]

export default function Spices() {
  return (
    <section id="spices" className="bg-white py-28 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-16">
          <p className="text-brand-gold uppercase tracking-[0.3em] text-xs font-bold mb-3 font-body">What We Offer</p>
          <h2 className="section-title">Our Spices</h2>
          <span className="gold-bar" />
          <p className="text-gray-500 max-w-xl mt-2 font-body leading-relaxed">
            Carefully sourced, cleaned, and ground to preserve maximum flavour — straight from the highlands of Sri Lanka.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8">
          {spices.map((s, i) => (
            <div key={s.name} className="flex items-start gap-5 py-5 border-b border-gray-100 group">
              <span className="text-3xl mt-0.5 group-hover:scale-110 transition-transform">{s.emoji}</span>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-display font-bold text-2xl text-brand-green-dark">{s.name}</p>
                </div>
                <p className="text-gray-500 text-base font-body leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
