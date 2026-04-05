'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'

const nutrition = [
    { label: 'Energy', value: '247 Kcal' },
    { label: 'Carbohydrate', value: '53 g' },
    { label: 'Protein', value: '4 g' },
    { label: 'Fat', value: '1.2 g' },
]

const whyUs = [
    '100% pure and natural',
    'Made from premium Ceylon cinnamon',
    'Rich aroma and mild sweet flavor',
    'No additives or preservatives',
]

const sriLankanUses = [
    'Add to milk rice and traditional sweets for natural sweetness',
    'Use in kiri hodi and curries for enhanced aroma',
    'Add to tea and herbal drinks for flavor and warmth',
    'Mix into desserts and bakery items',
    'Use in spice blends and traditional recipes',
]

const commonUses = [
    'Sprinkle on cakes, pastries, and desserts',
    'Add to coffee, tea, and hot chocolate',
    'Use in oatmeal, cereals, and smoothies',
    'Add to baked goods (cookies, muffins, bread)',
    'Season roasted fruits and sweet dishes',
]

const healthUses = [
    'Add a pinch to warm water or herbal tea',
    'Combine with honey for natural wellness drinks',
]

const tabs = ['Description', 'Usage', 'Ingredients & Nutrition', 'Storage']

export default function CinnamonPowderPage() {
    const [activeTab, setActiveTab] = useState(0)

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
                        href="/#spices"
                        className="text-white/70 hover:text-brand-gold transition-colors text-sm font-body tracking-wide"
                    >
                        ← All Spices
                    </Link>
                </div>
            </nav>

            {/* ── Hero ── */}
            <section className="bg-brand-green-dark text-white overflow-hidden">
                <div className="max-w-7xl mx-auto px-6 lg:px-10 py-20 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

                    {/* Text */}
                    <div>
                        <p className="text-brand-gold uppercase tracking-[0.35em] text-xs font-bold mb-4 font-body">
                            Pure Ceylon Spices
                        </p>
                        <h1
                            className="font-display font-bold text-white leading-tight mb-4"
                            style={{ fontSize: 'clamp(2.8rem, 6vw, 5rem)' }}
                        >
                            Cinnamon<br />
                            <span className="text-brand-gold">Powder</span>
                        </h1>
                        <span className="block w-12 h-0.5 bg-brand-gold mb-6" />
                        <p className="text-white/65 font-body text-base leading-relaxed max-w-md">
                            Delicate aroma, mild sweetness, and superior quality — made from true Ceylon
                            cinnamon, the finest in the world, grown and harvested in Sri Lanka.
                        </p>
                        <div className="flex flex-wrap gap-3 mt-8">
                            {['100% Natural', 'True Ceylon', 'No Additives', 'Export Quality'].map(b => (
                                <span
                                    key={b}
                                    className="text-xs font-body font-bold uppercase tracking-widest text-brand-gold border border-brand-gold/40 px-3 py-1.5 rounded-sm"
                                >
                                    {b}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Product image placeholder */}
                    <div className="flex justify-center md:justify-end">
                        <div className="relative w-72 h-72 md:w-96 md:h-96 rounded-2xl overflow-hidden bg-white/5 border border-white/10 flex items-center justify-center">
                            {/*
                TODO: Replace this placeholder with:
                <Image
                  src="/products/cinnamon-powder.jpg"
                  alt="Nestraa Cinnamon Powder"
                  fill
                  className="object-cover"
                />
              */}
                            <div className="flex flex-col items-center gap-3 text-white/20">
                                <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                                    <rect x="3" y="3" width="18" height="18" rx="2" />
                                    <circle cx="8.5" cy="8.5" r="1.5" />
                                    <polyline points="21,15 16,10 5,21" />
                                </svg>
                                <p className="text-xs font-body tracking-widest uppercase">Product Image</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Tabs ── */}
            <div className="bg-white border-b border-gray-100 sticky top-16 z-40">
                <div className="max-w-7xl mx-auto px-6 lg:px-10">
                    <div className="flex overflow-x-auto">
                        {tabs.map((tab, i) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(i)}
                                className={`font-body text-sm font-bold uppercase tracking-widest px-6 py-5 border-b-2 whitespace-nowrap transition-colors ${activeTab === i
                                        ? 'border-brand-gold text-brand-green-dark'
                                        : 'border-transparent text-gray-400 hover:text-gray-600'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Tab Content ── */}
            <div className="max-w-7xl mx-auto px-6 lg:px-10 py-20">

                {/* ── Description ── */}
                {activeTab === 0 && (
                    <div className="max-w-3xl">
                        <p className="text-brand-gold uppercase tracking-[0.3em] text-xs font-bold mb-4 font-body">About This Product</p>
                        <h2 className="font-display font-bold text-brand-green-dark text-4xl md:text-5xl leading-tight mb-4">
                            The World&apos;s Finest<br />
                            <span className="text-brand-gold">True Cinnamon</span>
                        </h2>
                        <span className="block w-12 h-0.5 bg-brand-gold mb-8" />
                        <p className="text-gray-600 font-body text-lg leading-relaxed mb-6">
                            Sri Lanka is world-renowned for producing the finest Ceylon Cinnamon, also known
                            as &quot;True Cinnamon.&quot; Grown in carefully maintained plantations and harvested using
                            traditional methods, Sri Lankan cinnamon is valued for its delicate aroma, mild
                            sweetness, and superior quality.
                        </p>
                        <p className="text-gray-600 font-body text-lg leading-relaxed">
                            We proudly introduce Nestraa Cinnamon Powder, made from carefully selected,
                            high-grade Ceylon cinnamon, finely ground to preserve its natural fragrance and
                            flavor — bringing you pure, authentic quality in every pack.
                        </p>

                        {/* Why Us */}
                        <div className="mt-16">
                            <p className="text-brand-gold uppercase tracking-[0.3em] text-xs font-bold mb-6 font-body">Why Choose Nestraa?</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {whyUs.map((point, i) => (
                                    <div key={i} className="flex items-start gap-4 bg-white border border-gray-100 rounded-lg p-5">
                                        <span className="mt-0.5 w-5 h-5 rounded-full bg-brand-gold/20 flex items-center justify-center flex-shrink-0">
                                            <span className="block w-2 h-2 rounded-full bg-brand-gold" />
                                        </span>
                                        <p className="text-gray-700 font-body text-sm leading-relaxed">{point}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* ── Usage ── */}
                {activeTab === 1 && (
                    <div className="max-w-5xl">
                        <p className="text-brand-gold uppercase tracking-[0.3em] text-xs font-bold mb-4 font-body">How to Use</p>
                        <h2 className="font-display font-bold text-brand-green-dark text-4xl leading-tight mb-4">Usage Guide</h2>
                        <span className="block w-12 h-0.5 bg-brand-gold mb-12" />

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                            {/* Sri Lankan Style */}
                            <div className="bg-white rounded-xl border border-gray-100 p-7">
                                <div className="text-3xl mb-4">🍛</div>
                                <h3 className="font-display font-bold text-brand-green-dark text-xl mb-5">Sri Lankan Style</h3>
                                <ul className="space-y-3">
                                    {sriLankanUses.map((u, i) => (
                                        <li key={i} className="flex gap-3 items-start">
                                            <span className="text-brand-gold mt-1.5 text-xs flex-shrink-0">▸</span>
                                            <p className="text-gray-600 font-body text-sm leading-relaxed">{u}</p>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Common Uses */}
                            <div className="bg-white rounded-xl border border-gray-100 p-7">
                                <div className="text-3xl mb-4">🍝</div>
                                <h3 className="font-display font-bold text-brand-green-dark text-xl mb-5">Common Uses</h3>
                                <ul className="space-y-3">
                                    {commonUses.map((u, i) => (
                                        <li key={i} className="flex gap-3 items-start">
                                            <span className="text-brand-gold mt-1.5 text-xs flex-shrink-0">▸</span>
                                            <p className="text-gray-600 font-body text-sm leading-relaxed">{u}</p>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Health Use */}
                            <div className="bg-white rounded-xl border border-gray-100 p-7">
                                <div className="text-3xl mb-4">☕</div>
                                <h3 className="font-display font-bold text-brand-green-dark text-xl mb-5">Health Use</h3>
                                <ul className="space-y-3">
                                    {healthUses.map((u, i) => (
                                        <li key={i} className="flex gap-3 items-start">
                                            <span className="text-brand-gold mt-1.5 text-xs flex-shrink-0">▸</span>
                                            <p className="text-gray-600 font-body text-sm leading-relaxed">{u}</p>
                                        </li>
                                    ))}
                                </ul>

                                {/* Tip */}
                                <div className="mt-8 bg-brand-cream rounded-lg p-5 border-l-4 border-brand-gold">
                                    <p className="text-xs font-bold uppercase tracking-widest text-brand-gold font-body mb-2">Pro Tip</p>
                                    <p className="text-gray-600 font-body text-sm leading-relaxed">
                                        Add cinnamon during cooking or at the final stage to retain its natural aroma and sweetness.
                                    </p>
                                </div>
                            </div>

                        </div>
                    </div>
                )}

                {/* ── Ingredients & Nutrition ── */}
                {activeTab === 2 && (
                    <div className="max-w-3xl">
                        <p className="text-brand-gold uppercase tracking-[0.3em] text-xs font-bold mb-4 font-body">What&apos;s Inside</p>
                        <h2 className="font-display font-bold text-brand-green-dark text-4xl leading-tight mb-4">
                            Ingredients &amp; Nutrition
                        </h2>
                        <span className="block w-12 h-0.5 bg-brand-gold mb-12" />

                        {/* Ingredients */}
                        <div className="bg-white rounded-xl border border-gray-100 p-8 mb-8">
                            <h3 className="font-display font-bold text-brand-green-dark text-2xl mb-2">Ingredients</h3>
                            <p className="text-gray-400 font-body text-sm mb-6">Single ingredient. Nothing else.</p>
                            <div className="flex items-center gap-4 bg-brand-cream rounded-lg px-6 py-4">
                                <span className="text-2xl">🫙</span>
                                <div>
                                    <p className="font-body font-bold text-brand-green-dark text-base">100% Cinnamon</p>
                                    <p className="font-body text-gray-400 text-xs italic mt-0.5">Cinnamomum verum</p>
                                </div>
                            </div>
                        </div>

                        {/* Nutrition */}
                        <div className="bg-white rounded-xl border border-gray-100 p-8">
                            <h3 className="font-display font-bold text-brand-green-dark text-2xl mb-1">Nutrition Facts</h3>
                            <p className="text-gray-400 font-body text-sm mb-6">Per 100g serving</p>
                            <div className="divide-y divide-gray-100">
                                {nutrition.map((n, i) => (
                                    <div key={i} className="flex items-center justify-between py-4">
                                        <p className="font-body text-gray-600 text-sm">{n.label}</p>
                                        <p className="font-display font-bold text-brand-green-dark text-lg">{n.value}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* ── Storage ── */}
                {activeTab === 3 && (
                    <div className="max-w-2xl">
                        <p className="text-brand-gold uppercase tracking-[0.3em] text-xs font-bold mb-4 font-body">Keep It Fresh</p>
                        <h2 className="font-display font-bold text-brand-green-dark text-4xl leading-tight mb-4">Storage Instructions</h2>
                        <span className="block w-12 h-0.5 bg-brand-gold mb-12" />

                        <div className="space-y-5">
                            {[
                                { icon: '🌡️', title: 'Cool & Dry', desc: 'Keep in a cool, dry place away from direct sunlight and heat sources.' },
                                { icon: '🔒', title: 'Seal Tightly', desc: 'Always close the pack tightly after every use to preserve freshness and aroma.' },
                                { icon: '💧', title: 'Avoid Moisture', desc: 'Keep away from steam and moisture — do not place near the stove or sink.' },
                                { icon: '📅', title: 'Best Before', desc: 'Check the best before date printed on the pack for optimal flavor.' },
                            ].map((item, i) => (
                                <div key={i} className="flex items-start gap-6 bg-white rounded-xl border border-gray-100 p-6">
                                    <span className="text-3xl flex-shrink-0">{item.icon}</span>
                                    <div>
                                        <p className="font-display font-bold text-brand-green-dark text-lg mb-1">{item.title}</p>
                                        <p className="text-gray-500 font-body text-sm leading-relaxed">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </div>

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