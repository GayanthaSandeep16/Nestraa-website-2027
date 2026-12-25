import { useState } from 'react'
import type { Product } from '../data/products'
import ProductGallery from '../components/shop/ProductGallery'
import OrderDialog from '../components/shop/OrderDialog'
import { Availability, Price, ShopCard } from '../components/shop/parts'
import { offerLabel, salePrice } from '../../convex/lib/pricing'
import { defaultVariant, formatPrice, variantsOf } from '../lib/shop'
import { MAX_QUANTITY, addToCart } from '../lib/cart'
import DeliveryOffers from '../components/shop/DeliveryOffers'

interface ShopProductProps {
  product: Product
  products: Product[]
  onBack: () => void
  onOpenProduct: (slug: string) => void
  onViewDetails: (slug: string) => void
  onViewCart: () => void
}

const promises = [
  { title: 'From Haldummulla', text: 'Sri Lankan highland produce' },
  { title: 'Choose your size', text: 'Each pack size has its own price' },
  { title: 'Easy ordering', text: 'Pay cash on delivery' }
]

// Shop product page (/shop/<slug>), opened by the Buy button on a shop card. Light theme,
// so the product photos stand out. Details come from the same product data as the product
// page; prices, sizes and stock are set in Admin → Shop, and the price follows the chosen size.
export default function ShopProduct({ product, products, onBack, onOpenProduct, onViewDetails, onViewCart }: ShopProductProps) {
  const [ordering, setOrdering] = useState(false)
  const variants = variantsOf(product)
  const [size, setSize] = useState(() => defaultVariant(product)?.size)
  const [quantity, setQuantity] = useState(1)

  const variant = variants.find((item) => item.size === size)
  const canOrder = Boolean(variant?.inStock)
  // Which size was just added, so the button can confirm it.
  const [added, setAdded] = useState('')
  const buy = () => {
    if (!canOrder || !variant) return setOrdering(true)
    addToCart(product.slug, variant.size, quantity)
    setAdded(variant.size)
  }
  const images = Array.from(new Set([product.image, ...product.gallery].filter(Boolean)))

  const related = products
    .filter((item) => item.slug !== product.slug && item.inShop !== false)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 4)

  const infoSections = [
    { title: 'About this product', items: product.description },
    { title: 'Ingredients', items: product.ingredients },
    { title: 'How to use', items: product.usage },
    { title: 'Storage', items: product.storage }
  ].filter((section) => section.items.length)

  return (
    <main className="min-h-screen bg-cream-dark text-forest-900">
      <div className="relative isolate overflow-hidden">
        <div className="absolute inset-x-0 top-0 -z-10 h-[40rem] bg-[radial-gradient(ellipse_at_top_left,_rgba(212,160,23,0.14),_transparent_55%),radial-gradient(ellipse_at_top_right,_rgba(36,92,63,0.08),_transparent_50%)]" />

        <div className="mx-auto max-w-7xl px-4 pb-16 pt-24 sm:px-6 md:pb-24 md:pt-36">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-forest-900/45">
            <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 font-semibold text-forest-800 transition hover:text-gold-dark">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 6l-6 6 6 6" />
              </svg>
              Shop
            </button>
            <span>/</span>
            <span>{product.category}</span>
            <span>/</span>
            <span className="font-medium text-forest-900/80">{product.name}</span>
          </nav>

          <div className="mt-4 grid gap-6 md:mt-8 lg:gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <ProductGallery images={images} alt={product.name} />
            </div>

            {/* Details and buying */}
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-forest-900 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">{product.category}</span>
                {product.isPremium || offerLabel(product) ? (
                  <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold text-forest-950">
                    {offerLabel(product) ?? 'Premium'}
                  </span>
                ) : null}
              </div>

              <h1 className="mt-3 font-serif text-3xl leading-tight tracking-tight text-forest-900 md:text-5xl">{product.name}</h1>

              {product.tags.length ? (
                <div className="mt-4 flex flex-wrap gap-2 max-lg:order-1">
                  {product.tags.map((tag) => (
                    <span key={tag} className="rounded-full border border-forest-900/10 bg-white px-3 py-1 text-xs font-medium text-forest-800/80">
                      {tag}
                    </span>
                  ))}
                </div>
              ) : null}

              {product.shortDescription ? <p className="mt-4 text-base leading-7 text-forest-900/70 max-lg:order-1 lg:mt-6 lg:leading-8">{product.shortDescription}</p> : null}

              <div className="mt-4 rounded-[1.75rem] border lg:mt-8 border-forest-900/10 bg-white p-4 shadow-[0_30px_60px_-35px_rgba(6,47,34,0.45)] sm:p-7">
                {variants.length ? (
                  <>
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-forest-900/45">Price{variant ? ` · ${variant.size}` : ''}</p>
                        <p key={variant?.size} className="mt-1 animate-fade-up font-serif text-4xl text-forest-900 [animation-duration:0.3s]">
                          {variant ? <Price price={variant.price} product={product} /> : '—'}
                        </p>
                      </div>
                      <Availability inStock={canOrder} tone="light" />
                    </div>

                    <p className="mt-4 text-sm font-semibold text-forest-900 lg:mt-7">
                      Size: <span className="font-normal text-forest-900/60">{variant?.size}</span>
                    </p>
                    <div className="mt-3 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
                      {variants.map((item) => {
                        const selected = item.size === size
                        return (
                          <button
                            key={item.size}
                            type="button"
                            onClick={() => setSize(item.size)}
                            aria-pressed={selected}
                            className={`rounded-2xl border px-3 py-3 sm:min-w-[96px] sm:px-4 text-left transition ${
                              selected
                                ? 'border-forest-900 bg-forest-900 text-white shadow-[0_12px_30px_-12px_rgba(6,47,34,0.6)]'
                                : item.inStock
                                  ? 'border-forest-900/15 bg-white text-forest-900 hover:border-gold-dark'
                                  : 'border-dashed border-forest-900/15 bg-cream-dark text-forest-900/35'
                            }`}
                          >
                            <span className={`block text-sm font-bold ${item.inStock ? '' : 'line-through'}`}>{item.size}</span>
                            <span className={`block text-xs ${selected ? 'text-gold-light' : 'text-forest-900/55'}`}>
                              {item.inStock ? formatPrice(salePrice(item.price, product)) : 'Out of stock'}
                            </span>
                          </button>
                        )
                      })}
                    </div>

                    {canOrder && variant ? (
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-forest-900/10 pt-4 lg:mt-7 lg:pt-6">
                        <div className="flex items-center rounded-full border border-forest-900/15 bg-cream-dark">
                          <QuantityButton label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1}>
                            −
                          </QuantityButton>
                          <span className="w-10 text-center text-sm font-bold" aria-live="polite">
                            {quantity}
                          </span>
                          <QuantityButton label="Increase quantity" onClick={() => setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))} disabled={quantity >= MAX_QUANTITY}>
                            +
                          </QuantityButton>
                        </div>
                        <p className="text-sm text-forest-900/60">
                          Total <span className="ml-1 text-2xl font-bold text-forest-900">{formatPrice(salePrice(variant.price, product) * quantity)}</span>
                        </p>
                      </div>
                    ) : null}
                  </>
                ) : (
                  <p className="text-sm leading-7 text-forest-900/70">
                    Prices for this product are coming soon. Message us for the latest price and pack sizes.
                  </p>
                )}

                {added ? (
                  <div role="status" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                    <span>Added {added} to your cart.</span>
                    <button type="button" onClick={onViewCart} className="min-h-11 font-bold underline">
                      View cart &amp; checkout
                    </button>
                  </div>
                ) : null}
                <DeliveryOffers className="mt-4 text-forest-800" />

                <div className="mt-4 flex flex-col gap-3 sm:flex-row lg:mt-6">
                  {canOrder || !variants.length ? (
                    <button
                      type="button"
                      onClick={buy}
                      className="hidden flex-1 items-center justify-center gap-2 rounded-full bg-gold lg:inline-flex px-6 py-4 text-sm font-bold text-forest-950 shadow-[0_14px_30px_-14px_rgba(184,134,11,0.8)] transition hover:bg-gold-light"
                    >
                      {canOrder ? 'Add to cart' : 'Ask for price'}
                    </button>
                  ) : (
                    <span className="hidden flex-1 cursor-not-allowed lg:inline-flex items-center justify-center rounded-full bg-forest-900/5 px-6 py-4 text-sm font-bold text-forest-900/40">
                      {variant?.size} is out of stock
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onViewDetails(product.slug)}
                    className="inline-flex items-center justify-center rounded-full border border-forest-900/20 px-6 py-4 text-sm font-semibold text-forest-900 transition hover:border-forest-900 hover:bg-forest-900 hover:text-white"
                  >
                    Full product details
                  </button>
                </div>
              </div>

              <ul className="mt-4 grid grid-cols-3 gap-2 max-lg:order-1 sm:gap-3 lg:mt-6">
                {promises.map((item) => (
                  <li key={item.title} className="rounded-2xl border border-forest-900/10 bg-white/70 p-3 sm:p-4">
                    <p className="text-xs font-semibold text-gold-dark sm:text-sm">{item.title}</p>
                    <p className="mt-1 hidden text-xs leading-5 text-forest-900/55 sm:block">{item.text}</p>
                  </li>
                ))}
              </ul>

              {infoSections.length ? (
                <div className="mt-4 max-lg:order-1 lg:mt-8 divide-y divide-forest-900/10 rounded-[1.75rem] border border-forest-900/10 bg-white">
                  {infoSections.map((section, i) => (
                    <details key={section.title} open={i === 0} className="group px-6 py-5">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-forest-900">
                        {section.title}
                        <svg viewBox="0 0 24 24" className="h-5 w-5 text-gold-dark transition group-open:rotate-45" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </summary>
                      <div className="mt-3 space-y-2 text-sm leading-7 text-forest-900/65">
                        {section.items.map((item) => (
                          <p key={item}>{item}</p>
                        ))}
                      </div>
                    </details>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          {related.length ? (
            <section className="mt-12 md:mt-24">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-dark">More from Nestraa</p>
                  <h2 className="mt-2 font-serif text-3xl text-forest-900">You may also like</h2>
                </div>
                <button type="button" onClick={onBack} className="text-sm font-semibold text-forest-800 transition hover:text-gold-dark">
                  View all &rarr;
                </button>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
                {related.map((item) => (
                  <ShopCard key={item.slug} product={item} tone="light" onBuy={() => onOpenProduct(item.slug)} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>

      {/* Phones and tablets: the order button stays in reach. Sticky (not fixed) so it never covers the footer. */}
      <div className="sticky bottom-0 z-40 flex items-center justify-between gap-3 border-t border-forest-900/10 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="min-w-0">
          <p className="text-xs text-forest-900/55">{variant ? `${variant.size}${canOrder ? ` × ${quantity}` : ''}` : 'Price on request'}</p>
          {variant ? <p className="text-xl font-bold">{formatPrice(salePrice(variant.price, product) * (canOrder ? quantity : 1))}</p> : null}
        </div>
        {canOrder || !variants.length ? (
          <button
            type="button"
            onClick={buy}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-gold px-6 text-sm font-bold text-forest-950"
          >
            {canOrder ? 'Add to cart' : 'Ask for price'}
          </button>
        ) : (
          <span className="text-sm font-bold text-red-700">Out of stock</span>
        )}
      </div>

      {ordering ? (
        <OrderDialog items={[{ slug: product.slug, quantity }]} summary={`${product.name} · price confirmed on our call`} onClose={() => setOrdering(false)} />
      ) : null}
    </main>
  )
}

function QuantityButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled: boolean; children: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-11 w-11 items-center justify-center rounded-full text-lg text-forest-900 transition hover:bg-forest-900/5 disabled:opacity-30"
    >
      {children}
    </button>
  )
}
