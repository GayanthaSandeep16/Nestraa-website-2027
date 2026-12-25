import { useMemo, useState } from 'react'
import { useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import type { Product, ProductCategory } from '../data/products'
import { salePrice } from '../../convex/lib/pricing'
import { ShopCard } from '../components/shop/parts'
import DeliveryOffers from '../components/shop/DeliveryOffers'
import { cardVariant, formatPrice, isAvailable } from '../lib/shop'

type Category = 'All' | ProductCategory
type Sort = 'featured' | 'price-asc' | 'price-desc'

const categories: Category[] = ['All', 'Spices', 'Food', 'Herbal']

const sortOptions: { value: Sort; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' }
]

// What the card charges, after any discount. Used for sorting and the price filter.
const cardPrice = (product: Product) => {
  const variant = cardVariant(product)
  return variant && salePrice(variant.price, product)
}

interface ShopProps {
  products: Product[]
  onOpenProduct: (slug: string) => void
}

// Shop page: every published product with its first pack size price (e.g. 50g).
// "Buy" opens the product's shop page, where the size can be changed and the price follows.
export default function Shop({ products: allProducts, onOpenProduct }: ShopProps) {
  // Heading text and visible products are managed in Admin → Shop.
  const settings = useQuery(api.shop.getSettings)
  const products = useMemo(() => allProducts.filter((product) => product.inShop !== false), [allProducts])

  // The price range covers every card price, rounded up to the next 500.
  const highestPrice = Math.max(0, ...products.map((product) => cardPrice(product) ?? 0))
  const priceLimit = Math.max(2500, Math.ceil(highestPrice / 500) * 500)

  const [category, setCategory] = useState<Category>('All')
  const [searchText, setSearchText] = useState('')
  const [sort, setSort] = useState<Sort>('featured')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [priceRange, setPriceRange] = useState<{ min: number; max?: number }>({ min: 0 })
  // Phones keep price and stock filters folded so products show sooner.
  const [showMore, setShowMore] = useState(false)

  const maxPrice = priceRange.max ?? priceLimit
  const priceFiltered = priceRange.min > 0 || maxPrice < priceLimit

  const visibleProducts = useMemo(() => {
    const query = searchText.trim().toLowerCase()
    const matches = products.filter((product) => {
      const productPrice = cardPrice(product)
      return (
        (category === 'All' || product.category === category) &&
        (product.name.toLowerCase().includes(query) || product.tags.some((tag) => tag.toLowerCase().includes(query))) &&
        (!inStockOnly || isAvailable(product)) &&
        // Products without a price yet are only hidden once a price range is set.
        (!priceFiltered || (productPrice !== undefined && productPrice >= priceRange.min && productPrice <= maxPrice))
      )
    })
    if (sort === 'featured') return matches
    // Products without a price yet go last either way.
    return [...matches].sort((a, b) => {
      const pa = cardPrice(a)
      const pb = cardPrice(b)
      if (pa === undefined || pb === undefined) return pa === undefined ? (pb === undefined ? 0 : 1) : -1
      return sort === 'price-asc' ? pa - pb : pb - pa
    })
  }, [products, category, searchText, sort, inStockOnly, priceFiltered, priceRange.min, maxPrice])

  const clearFilters = () => {
    setCategory('All')
    setSearchText('')
    setSort('featured')
    setInStockOnly(false)
    setPriceRange({ min: 0 })
  }

  const filtersActive = category !== 'All' || searchText !== '' || sort !== 'featured' || inStockOnly || priceFiltered

  return (
    <main className="min-h-screen bg-forest-900 text-white">
      {/* Header runs under the floating navbar, same as Our Products */}
      <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,_#061a12_0%,_#062f22_100%)] px-4 pb-8 pt-28 text-center sm:px-6 md:pb-16 md:pt-44">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_rgba(212,160,23,0.22),_transparent_50%)]" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,_rgba(36,92,63,0.45),_transparent_55%)]" />
        <div className="bg-grain pointer-events-none absolute inset-0 -z-10 opacity-[0.06] mix-blend-overlay" />

        <div className="mx-auto max-w-4xl">
          <p className="inline-flex animate-fade-up items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            <span className="h-px w-8 bg-gold/60" />
            Nestraa Shop
            <span className="h-px w-8 bg-gold/60" />
          </p>
          <h1 className="mt-3 animate-fade-up font-serif text-3xl md:mt-5 font-medium tracking-tight [animation-delay:120ms] md:text-6xl">
            {settings?.title ?? 'Shop Fresh from Haldummulla'}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl animate-fade-up text-sm leading-6 md:mt-5 md:text-base md:leading-7 text-white/65 [animation-delay:240ms]">
            {settings ? settings.subtitle : 'Choose your spices, herbs and food products, pick the pack size you need and order in a few taps.'}
          </p>
          <DeliveryOffers className="mx-auto mt-3 max-w-2xl text-gold-light" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-24 pt-5 sm:px-6 md:pt-12">
        <div className="grid gap-4 md:gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
          {/* Filters */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[1.75rem] border border-white/10 bg-forest-700 p-4 lg:p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">Filters</p>
                <button
                  type="button"
                  onClick={clearFilters}
                  disabled={!filtersActive}
                  className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 text-xs font-semibold text-gold-light transition max-lg:min-h-11 hover:border-gold hover:bg-gold hover:text-forest-950 disabled:cursor-default disabled:border-white/10 disabled:bg-transparent disabled:text-white/35"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" />
                  </svg>
                  Reset
                </button>
              </div>
              <h2 className="mt-2 hidden font-serif text-2xl text-white lg:block">Refine your search</h2>

              <div className="mt-3 space-y-3 lg:mt-6 lg:space-y-6">
                <div>
                  <label htmlFor="shop-search" className="sr-only lg:not-sr-only lg:mb-2 lg:block lg:text-sm lg:font-medium lg:text-white/80">
                    Search product
                  </label>
                  <input
                    id="shop-search"
                    type="search"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search by name or tag"
                    className="w-full rounded-full border border-white/10 bg-forest-950/60 px-4 py-3 text-base text-white lg:text-sm outline-none placeholder:text-white/40 focus:border-gold"
                  />
                </div>

                <div>
                  <p className="mb-3 hidden text-sm font-medium text-white/80 lg:block">Category</p>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setCategory(item)}
                        className={`min-h-11 rounded-full px-4 py-2 text-sm lg:min-h-0 font-semibold transition ${
                          category === item
                            ? 'bg-gold text-forest-950'
                            : 'border border-white/10 bg-white/5 text-white/70 hover:border-gold hover:text-gold'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowMore((open) => !open)}
                  aria-expanded={showMore}
                  className="flex min-h-11 w-full items-center justify-between text-sm font-semibold text-gold-light lg:hidden"
                >
                  Price and stock{priceFiltered || inStockOnly ? ' (on)' : ''}
                  <span aria-hidden="true">{showMore ? '−' : '+'}</span>
                </button>

                <div className={showMore ? '' : 'max-lg:hidden'}>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-white/80">Price range</p>
                    <span className="text-sm text-gold-light">
                      {formatPrice(priceRange.min)} – {formatPrice(maxPrice)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <PriceInput
                      label="Minimum"
                      value={priceRange.min}
                      max={priceLimit}
                      onChange={(min) => setPriceRange((prev) => ({ ...prev, min }))}
                    />
                    <PriceInput
                      label="Maximum"
                      value={maxPrice}
                      max={priceLimit}
                      onChange={(max) => setPriceRange((prev) => ({ ...prev, max }))}
                    />
                  </div>
                </div>

                <label className={`${showMore ? '' : 'max-lg:hidden'} flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-white/10 bg-forest-950/40 px-4 py-3`}>
                  <span className="text-sm font-medium text-white/80">In stock only</span>
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="h-4 w-4 accent-[#D4A017]"
                  />
                </label>
              </div>
            </div>
          </aside>

          {/* Results */}
          <div>
            <div className="mb-4 flex items-center justify-between gap-3 md:mb-6 md:rounded-[1.5rem] md:border md:border-white/10 md:bg-white/5 md:px-5 md:py-4">
              <div>
                <p className="hidden text-xs font-semibold uppercase tracking-[0.3em] text-gold md:block">
                  {category === 'All' ? 'All categories' : category}
                </p>
                <h3 className="text-sm font-semibold text-white md:mt-1 md:text-2xl">
                  {visibleProducts.length} {visibleProducts.length === 1 ? 'product' : 'products'} found
                </h3>
              </div>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                aria-label="Sort products"
                className="rounded-full border border-white/10 bg-forest-950 px-4 py-2.5 text-base text-white max-md:min-h-11 md:px-5 md:text-sm outline-none focus:border-gold"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {visibleProducts.length === 0 ? (
              <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-10 text-center text-white/70">
                No products match these filters. Try a wider price range or{' '}
                <button type="button" onClick={clearFilters} className="font-semibold text-gold underline-offset-4 hover:underline">
                  reset the filters
                </button>
                .
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-3">
                {visibleProducts.map((product) => (
                  <ShopCard key={product.slug} product={product} onBuy={() => onOpenProduct(product.slug)} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

    </main>
  )
}

function PriceInput({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (value: number) => void }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs uppercase tracking-[0.2em] text-white/45">{label}</span>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={max}
        step={50}
        value={value}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
        className="w-full rounded-2xl border border-white/10 bg-forest-950/60 px-3 py-2.5 text-base text-white outline-none lg:text-sm focus:border-gold"
      />
    </label>
  )
}
