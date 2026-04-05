import Image from 'next/image'
import Link from 'next/link'

const products = [
    {
        slug: 'ginger-powder',
        name: 'Ginger Powder',
        tagline: 'Warm, pungent & packed with natural goodness',
        badges: ['100% Natural', 'Strong Aroma'],
        emoji: '🫚',
    },
    {
        slug: 'pepper-powder',
        name: 'Pepper Powder',
        tagline: 'Bold, sharp & freshly ground from Ceylon highlands',
        badges: ['Highland Origin', 'No Additives'],
        emoji: '🌑',
    },
    {
        slug: 'cinnamon-powder',
        name: 'Cinnamon Powder',
        tagline: 'Delicate aroma & mild sweetness of True Ceylon Cinnamon',
        badges: ['True Ceylon', 'Export Quality'],
        emoji: '🟤',
    },
    {
        slug: 'turmeric-powder',
        name: 'Turmeric Powder',
        tagline: 'Rich golden color & powerful health benefits',
        badges: ['Rich Color', '100% Natural'],
        emoji: '🟡',
    },
    {
        slug: 'chili-powder',
        name: 'Chili Powder',
        tagline: 'Vibrant red, bold heat & pure Sri Lankan fire',
        badges: ['Bold Heat', 'No Additives'],
        emoji: '🌶️',
    },
    {
        slug: 'roasted-curry-powder',
        name: 'Roasted Curry Powder',
        tagline: 'Deep-roasted signature blend of hand-selected spices',
        badges: ['Traditional Blend', 'Deep Roasted'],
        emoji: '🫙',
    },
    {
        slug: 'heenbovitiya-powder',
        name: 'Heenbovitiya Powder',
        tagline: 'Rare Ayurvedic herb from Sri Lanka\'s natural highlands',
        badges: ['100% Herbal', 'Ayurvedic'],
        emoji: '🌿',
    },
    {
        slug: 'garlic-powder',
        name: 'Garlic Powder',
        tagline: 'Pure, intense garlic — no fillers, no additives',
        badges: ['No Fillers', 'Export Quality'],
        emoji: '🧄',
    },
]

export const metadata = {
    title: 'Our Products | Nestraa Pure Ceylon Spices',
    description:
        'Browse all Nestraa pure Ceylon spice products — ginger, pepper, cinnamon, turmeric, chili, roasted curry powder, heenbovitiya, and garlic powders.',
}

export default function ProductsPage() {
    return (
        <div className="min-h-screen bg-brand-cream">

            {/* ── Navbar ── */}
            <nav className="bg-brand-green-dark sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center">
                        <Image
                            src="/Nestraa-logo.png"
                            alt="Nestraa"
                            width={110}
                            height={36}
                            className="h-9 w-auto object-contain brightness-0 invert"
                        />
                    </Link>
                    <Link
                        href="/"
                        className="text-white/70 hover:text-brand-gold transition-colors text-sm font-body tracking-wide"
                    >
                        ← Home
                    </Link>
                </div>
            </nav>

            {/* ── Hero banner ── */}
            <section className="bg-brand-green-dark text-white">
                <div className="max-w-7xl mx-auto px-6 lg:px-10 py-20">
                    <p className="text-brand-gold uppercase tracking-[0.35em] text-xs font-bold mb-4 font-body">
                        Pure Ceylon Spices
                    </p>
                    <h1
                        className="font-display font-bold text-white leading-tight mb-4"
                        style={{ fontSize: 'clamp(2.4rem, 5vw, 4rem)' }}
                    >
                        All{' '}
                        <span className="text-brand-gold">Products</span>
                    </h1>
                    <span className="block w-12 h-0.5 bg-brand-gold mb-6" />
                    <p className="text-white/60 font-body text-base leading-relaxed max-w-xl">
                        Every Nestraa product is made from carefully selected Sri Lankan ingredients —
                        hygienically processed, finely ground, and free from additives.
                    </p>
                </div>
            </section>

            {/* ── Product grid ── */}
            <section className="max-w-7xl mx-auto px-6 lg:px-10 py-20">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {products.map((p) => (
                        <Link
                            key={p.slug}
                            href={`/products/${p.slug}`}
                            className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                        >
                            {/* Image area */}
                            <div className="bg-brand-green-dark/5 h-48 flex items-center justify-center border-b border-gray-100">
                                <div className="flex flex-col items-center gap-3 text-brand-green-dark/20 group-hover:text-brand-green-dark/30 transition-colors">
                                    <span className="text-6xl">{p.emoji}</span>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-6">
                                <h2 className="font-display font-bold text-brand-green-dark text-xl mb-2 leading-snug group-hover:text-brand-gold transition-colors">
                                    {p.name}
                                </h2>
                                <p className="text-gray-500 font-body text-sm leading-relaxed mb-4">
                                    {p.tagline}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {p.badges.map((b) => (
                                        <span
                                            key={b}
                                            className="text-[10px] font-body font-bold uppercase tracking-widest text-brand-gold border border-brand-gold/40 px-2.5 py-1 rounded-sm"
                                        >
                                            {b}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Footer row */}
                            <div className="px-6 pb-5 flex items-center justify-between">
                                <span className="text-xs font-body text-gray-400 tracking-wide uppercase">View details</span>
                                <span className="text-brand-gold text-sm group-hover:translate-x-1 transition-transform duration-200">→</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* ── Footer strip ── */}
            <div className="bg-brand-green-dark text-white/40 text-xs text-center py-6 font-body tracking-wide">
                © {new Date().getFullYear()} Nestra (Private) Limited ·{' '}
                <Link href="https://www.nestraa.lk" className="hover:text-brand-gold transition-colors">
                    www.nestraa.lk
                </Link>
            </div>

        </div>
    )
}
