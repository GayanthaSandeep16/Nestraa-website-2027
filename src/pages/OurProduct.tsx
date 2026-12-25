import { offerLabel } from '../../convex/lib/pricing'
import { Price } from '../components/shop/parts'
import { cardVariant } from '../lib/shop'
import { buildPath, inApp } from '../lib/router'
import { useMemo, useState } from 'react'
import type { Product, ProductCategory } from '../data/products'

type Category = 'All' | ProductCategory

const categories: Category[] = ['All', 'Spices', 'Food', 'Herbal']

// Reads ?category=spices from the URL so links (e.g. from the home page) open pre-filtered.
export function categoryFromSearch(search: string): Category {
  const value = new URLSearchParams(search).get('category')?.toLowerCase()
  return categories.find((category) => category.toLowerCase() === value) ?? 'All'
}

export function categorySearch(category: Category) {
  return category === 'All' ? '' : `?category=${category.toLowerCase()}`
}

interface OurProductProps {
  products: Product[]
  onViewProduct?: (slug: string) => void
  onBuy: (slug: string) => void
  search?: string
  onSearchChange?: (search: string) => void
}

export default function OurProduct({ products, onViewProduct, onBuy, search = '', onSearchChange }: OurProductProps) {
  const selectedCategory = categoryFromSearch(search)
  const setSelectedCategory = (category: Category) => onSearchChange?.(categorySearch(category))
  const [searchText, setSearchText] = useState('')

  const filteredProducts = useMemo(() => {
    const query = searchText.toLowerCase()
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory

      const matchesSearch =
        product.name.toLowerCase().includes(query) ||
        product.description.join(' ').toLowerCase().includes(query) ||
        product.tags.some((tag) => tag.toLowerCase().includes(query))

      return matchesCategory && matchesSearch
    })
  }, [products, selectedCategory, searchText])

  return (
    <main className="min-h-screen bg-forest-900 text-white">
      {/* Header runs under the floating navbar, same as the home page hero */}
      <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,_#061a12_0%,_#062f22_100%)] px-6 pb-20 pt-40 text-center md:pt-44">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,_rgba(212,160,23,0.22),_transparent_50%)]" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_rgba(36,92,63,0.45),_transparent_55%)]" />
        <div className="bg-grain pointer-events-none absolute inset-0 -z-10 opacity-[0.06] mix-blend-overlay" />

        <div className="mx-auto max-w-4xl">
          <p className="inline-flex animate-fade-up items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            <span className="h-px w-8 bg-gold/60" />
            Nestraa Products
            <span className="h-px w-8 bg-gold/60" />
          </p>

          <h1 className="mt-5 animate-fade-up font-serif text-4xl font-medium tracking-tight [animation-delay:120ms] md:text-6xl">
            Our Available Products
          </h1>

          <p className="mx-auto mt-5 max-w-2xl animate-fade-up text-base leading-7 text-white/65 [animation-delay:240ms]">
            Explore our premium spices, herbal products, and food products carefully prepared from Sri Lankan
            highland ingredients.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        {/* relative z-10 keeps the bar above the header it overlaps (the header is positioned) */}
        <div className="relative z-10 -mt-8 mb-10 rounded-[1.75rem] border border-white/10 bg-forest-950/80 p-4 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] md:p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white outline-none placeholder:text-white/40 focus:border-gold md:max-w-md"
            />

            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                    selectedCategory === category
                      ? 'bg-gold text-forest-950'
                      : 'border border-white/10 bg-white/5 text-white/70 hover:border-gold hover:text-gold'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-10 text-center text-white/70">
            No products found. Try another search or category.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <article
                key={product.slug}
                className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-forest-700 transition duration-500 hover:-translate-y-1.5 hover:border-gold/50 hover:shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-forest-950">
                  <img
                    src={product.image}
                    loading="lazy"
                    decoding="async"
                    alt={product.name}
                    onError={(e) => {
                      // Products without a photo yet show the Nestraa logo instead of a broken image.
                      const img = e.currentTarget
                      if (img.dataset.fallback) return
                      img.dataset.fallback = '1'
                      img.src = '/assets/Logo/Nestraa-logo.png'
                      img.className = 'h-full w-full object-contain p-12 opacity-60'
                    }}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />

                  <span className="absolute left-4 top-4 rounded-full bg-forest-950/85 px-3 py-1 text-xs font-semibold text-gold-light">
                    {product.category}
                  </span>
                  {product.isPremium || offerLabel(product) ? (
                    <span className="absolute right-4 top-4 rounded-full bg-gold px-3 py-1 text-xs font-bold text-forest-950">
                      {offerLabel(product) ?? 'Premium'}
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-serif text-xl leading-snug text-white">{product.name}</h2>
                  {product.price ? (
                    <p className="mt-1 text-sm font-bold text-gold">
                      <Price variant={{ ...cardVariant(product)!, price: product.price }} product={product} />
                    </p>
                  ) : null}

                  <div className="mt-auto flex gap-2 pt-5">
                    {product.inShop !== false ? (
                      <button
                        type="button"
                        onClick={() => onBuy(product.slug)}
                        className="flex-1 rounded-full bg-gold px-4 py-3 text-sm font-bold text-forest-950 transition hover:bg-gold-light"
                      >
                        Buy now
                      </button>
                    ) : null}
                    <a
                      href={buildPath('productviewer', product.slug)}
                      onClick={inApp(() => onViewProduct?.(product.slug))}
                      className="flex-1 rounded-full border border-white/20 px-4 text-center py-3 text-sm font-semibold text-white transition hover:border-gold hover:text-gold"
                    >
                      View details
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
