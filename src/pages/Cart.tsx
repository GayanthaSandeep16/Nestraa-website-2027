import { useState } from 'react'
import { useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { describeRule, packKind, quoteOrder, salePrice } from '../../convex/lib/pricing'
import type { Product } from '../data/products'
import OrderDialog from '../components/shop/OrderDialog'
import DeliveryOffers from '../components/shop/DeliveryOffers'
import { Price, ProductImage } from '../components/shop/parts'
import { MAX_QUANTITY, clearCart, removeFromCart, setQuantity, useCart } from '../lib/cart'
import { formatPrice, variantsOf } from '../lib/shop'

interface CartProps {
  products: Product[]
  onContinue: () => void
  onOpenProduct: (slug: string) => void
}

// The cart (/cart): every picked pack, the delivery calculation and checkout.
export default function Cart({ products, onContinue, onOpenProduct }: CartProps) {
  const cart = useCart()
  const delivery = useQuery(api.shop.getDelivery)
  const [ordering, setOrdering] = useState(false)

  const lines = cart.map((item) => {
    const product = products.find((p) => p.slug === item.slug && p.inShop !== false)
    const variant = product && variantsOf(product).find((v) => v.size === item.size)
    const unitPrice = product && variant?.inStock ? salePrice(variant.price, product) : undefined
    return { ...item, product, variant, unitPrice, category: product?.category ?? '', lineTotal: unitPrice === undefined ? undefined : unitPrice * item.quantity }
  })
  const available = lines.filter((line) => line.unitPrice !== undefined)
  const blocked = available.length !== lines.length
  const quote = delivery && quoteOrder(available, delivery)
  // The offer the shopper is closest to; only worth saying when delivery is not already free.
  const nearest = quote && !quote.freeBy ? [...quote.progress].sort((a, b) => a.remaining / a.rule.packs - b.remaining / b.rule.packs)[0] : undefined

  return (
    <div className="mx-auto min-h-[60vh] max-w-5xl px-4 pb-24 pt-8 sm:px-6">
      <h1 className="font-serif text-4xl text-white">Your cart</h1>
      <DeliveryOffers className="mt-3 text-gold-light" />

      {!lines.length ? (
        <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
          <p className="text-white/70">Your cart is empty.</p>
          <button type="button" onClick={onContinue} className="mt-6 rounded-full bg-gold px-7 py-3 text-sm font-bold text-forest-950">
            Browse the shop
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
          <ul className="divide-y divide-forest-900/10 rounded-3xl bg-white px-4 text-forest-900 sm:px-6">
            {lines.map((line) => {
              const name = line.product?.name ?? line.slug
              return (
                <li key={`${line.slug}-${line.size}`} className="flex gap-4 py-4">
                  <button type="button" onClick={() => onOpenProduct(line.slug)} aria-label={`Open ${name}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-cream">
                    <ProductImage src={line.product?.image} alt="" className="h-full w-full object-cover" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-lg leading-snug">{name}</p>
                    <p className="text-sm text-forest-900/60">
                      {line.size}
                      {line.variant && line.unitPrice !== undefined ? (
                        <>
                          {' · '}
                          <Price price={line.variant.price} product={line.product!} /> each
                        </>
                      ) : null}
                    </p>
                    {line.unitPrice === undefined ? <p className="text-sm font-semibold text-red-700">No longer available. Please remove it.</p> : null}
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <div className="flex items-center rounded-full border border-forest-900/15">
                        <button type="button" aria-label={`Decrease quantity of ${name} ${line.size}`} disabled={line.quantity <= 1} onClick={() => setQuantity(line.slug, line.size, line.quantity - 1)} className="h-11 w-11 disabled:opacity-30">
                          −
                        </button>
                        <span className="w-8 text-center text-sm font-bold" aria-live="polite">{line.quantity}</span>
                        <button type="button" aria-label={`Increase quantity of ${name} ${line.size}`} disabled={line.quantity >= MAX_QUANTITY} onClick={() => setQuantity(line.slug, line.size, line.quantity + 1)} className="h-11 w-11 disabled:opacity-30">
                          +
                        </button>
                      </div>
                      <button type="button" onClick={() => removeFromCart(line.slug, line.size)} className="min-h-11 text-sm font-semibold text-forest-900/60 underline">
                        Remove
                      </button>
                    </div>
                  </div>
                  <p className="whitespace-nowrap font-bold">{line.lineTotal !== undefined ? formatPrice(line.lineTotal) : '—'}</p>
                </li>
              )
            })}
          </ul>

          <section aria-label="Order summary" className="rounded-3xl bg-white p-6 text-forest-900 lg:sticky lg:top-28">
            <h2 className="font-serif text-2xl">Order summary</h2>
            {quote ? (
              <>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt>Subtotal</dt>
                    <dd className="font-semibold">{formatPrice(quote.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt>Delivery</dt>
                    <dd className={`text-right font-semibold ${quote.freeBy ? 'text-emerald-700' : ''}`}>
                      {quote.freeBy ? 'FREE' : quote.fee === undefined ? 'Confirmed on our call' : formatPrice(quote.fee)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-forest-900/10 pt-3 text-lg font-bold">
                    <dt>Total</dt>
                    <dd>{formatPrice(quote.total)}{quote.fee === undefined ? ' + delivery' : ''}</dd>
                  </div>
                </dl>
                <p role="status" className="mt-4 rounded-2xl bg-cream-dark p-3 text-sm">
                  {quote.freeBy
                    ? `You have free delivery (${describeRule(quote.freeBy)}).`
                    : nearest
                      ? `Add ${nearest.remaining} more ${nearest.rule.size} ${packKind(nearest.rule)}pack${nearest.remaining > 1 ? 's' : ''} for free delivery.`
                      : 'Pay cash when your order is delivered.'}
                </p>
              </>
            ) : (
              <p className="mt-4 text-sm text-forest-900/60">Calculating delivery...</p>
            )}
            <button type="button" disabled={!quote || blocked} onClick={() => setOrdering(true)} className="mt-4 w-full rounded-full bg-gold px-6 py-4 text-sm font-bold text-forest-950 disabled:opacity-50">
              Checkout · Cash on delivery
            </button>
            <button type="button" onClick={onContinue} className="mt-2 min-h-11 w-full text-sm font-semibold underline">
              Continue shopping
            </button>
          </section>
        </div>
      )}

      {ordering ? (
        <OrderDialog
          items={available.map(({ slug, size, quantity }) => ({ slug, size, quantity }))}
          summary={quote ? `${available.length} item${available.length === 1 ? '' : 's'} · ${formatPrice(quote.total)}${quote.freeBy ? ' with free delivery' : quote.fee === undefined ? ' + delivery' : ' including delivery'}` : ''}
          onSent={clearCart}
          onClose={() => setOrdering(false)}
        />
      ) : null}
    </div>
  )
}
