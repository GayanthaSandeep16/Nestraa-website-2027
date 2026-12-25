import { buildPath, inApp } from '../../lib/router'
import type { Product, ProductVariant } from '../../data/products'
import { discountPercentOf, offerLabel, salePrice } from '../../../convex/lib/pricing'
import { cardVariant, formatPrice, isAvailable, variantsOf } from '../../lib/shop'

const LOGO = '/assets/Logo/Nestraa-logo.png'

type Tone = 'dark' | 'light'

export function Availability({ inStock, tone = 'dark' }: { inStock: boolean; tone?: Tone }) {
  const colours =
    tone === 'light'
      ? inStock
        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20'
        : 'bg-red-50 text-red-700 ring-1 ring-red-600/20'
      : inStock
        ? 'bg-emerald-400/15 text-emerald-300'
        : 'bg-red-400/15 text-red-300'
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${colours}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${inStock ? (tone === 'light' ? 'bg-emerald-500' : 'bg-emerald-400') : tone === 'light' ? 'bg-red-500' : 'bg-red-400'}`} />
      {inStock ? 'In stock' : 'Out of stock'}
    </span>
  )
}

// Products without a photo yet show the Nestraa logo instead of a broken image.
export function ProductImage({ src, alt, className, eager = false }: { src?: string; alt: string; className: string; eager?: boolean }) {
  return (
    <img
      src={src || LOGO}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      onError={(e) => {
        const img = e.currentTarget
        if (img.dataset.fallback) return
        img.dataset.fallback = '1'
        img.src = LOGO
        img.className = 'h-full w-full object-contain p-10 opacity-60'
      }}
      className={className}
    />
  )
}

// The price to pay, with the original struck through while a discount is on.
export function Price({ variant, product, wasClass = 'text-current opacity-60' }: { variant: ProductVariant; product: Product; wasClass?: string }) {
  return (
    <>
      {discountPercentOf(product, variant) ? (
        <s className={`mr-2 text-[0.7em] font-normal ${wasClass}`}>
          <span className="sr-only">Was </span>
          {formatPrice(variant.price)}
        </s>
      ) : null}
      <span className="whitespace-nowrap">{formatPrice(salePrice(variant, product))}</span>
    </>
  )
}

// Shop card: photo, name, the first pack size price (e.g. 50g) and a Buy button.
// `tone="light"` is used on the white product page.
export function ShopCard({ product, onBuy, tone = 'dark' }: { product: Product; onBuy: () => void; tone?: Tone }) {
  const variant = cardVariant(product)
  const sizeCount = variantsOf(product).length
  const available = isAvailable(product)
  const light = tone === 'light'

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border sm:rounded-[1.75rem] transition duration-500 hover:-translate-y-1.5 hover:border-gold/50 ${
        light
          ? 'border-forest-900/10 bg-white shadow-[0_10px_30px_-18px_rgba(6,47,34,0.35)] hover:shadow-[0_30px_60px_-25px_rgba(6,47,34,0.45)]'
          : 'border-white/10 bg-forest-700 hover:shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]'
      }`}
    >
      <a href={buildPath('shopitem', product.slug)} onClick={inApp(onBuy)} className={`relative block aspect-square overflow-hidden sm:aspect-[4/3] ${light ? 'bg-cream' : 'bg-forest-950'}`} aria-label={`Open ${product.name}`}>
        <ProductImage src={product.image} alt={product.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <span className="absolute left-4 top-4 hidden sm:inline rounded-full bg-forest-950/85 px-3 py-1 text-xs font-semibold text-gold-light">{product.category}</span>
        {product.isPremium || offerLabel(product) ? (
          <span className="absolute right-2 top-2 sm:right-4 sm:top-4 rounded-full bg-gold px-3 py-1 text-xs font-bold text-forest-950">
            {offerLabel(product) ?? 'Premium'}
          </span>
        ) : null}
      </a>

      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <h2 className={`font-serif text-base leading-snug sm:text-xl ${light ? 'text-forest-900' : 'text-white'}`}>{product.name}</h2>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-2 sm:mt-3 sm:gap-3">
          {variant ? (
            <div>
              <p className={`text-xs ${light ? 'text-forest-900/50' : 'text-white/50'}`}>
                {sizeCount > 1 ? 'From ' : ''}
                {variant.size}
              </p>
              <p className={`text-lg font-bold ${light ? 'text-gold-dark' : 'text-gold'}`}>
                <Price variant={variant} product={product} />
              </p>
            </div>
          ) : (
            <p className={`text-sm ${light ? 'text-forest-900/55' : 'text-white/55'}`}>Price on request</p>
          )}
          {/* On phones only "Out of stock" is worth the space */}
          {sizeCount ? (
            <span className={available ? 'max-sm:hidden' : ''}>
              <Availability inStock={available} tone={tone} />
            </span>
          ) : null}
        </div>

        <div className="mt-auto pt-3 sm:pt-5">
          <button
            type="button"
            onClick={onBuy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-5 min-h-11 py-2.5 sm:py-3 text-sm font-bold text-forest-950 transition hover:bg-gold-light"
          >
            Buy
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 7h12l-1 13H7L6 7zM9 7a3 3 0 0 1 6 0" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  )
}
