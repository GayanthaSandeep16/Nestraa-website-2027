import type { Product } from '../../data/products'
import Reveal from '../Reveal'
import { ShopCard } from '../shop/parts'
import SectionTitle from './SectionTitle'

interface OffersSectionProps {
  products: Product[]
  onOpenProduct: (slug: string) => void
}

// Lists the discounted products, or says there are none.
export default function OffersSection({ products, onOpenProduct }: OffersSectionProps) {
  return (
    <section className="bg-forest-800 py-24">
      <div className="mx-auto max-w-7xl px-6">
        {products.length ? (
          <>
            <SectionTitle small="Special Offers" title="On Sale Now" description="Discounted prices for a limited time." />
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {products.map((product) => (
                <ShopCard key={product.slug} product={product} onBuy={() => onOpenProduct(product.slug)} />
              ))}
            </div>
          </>
        ) : (
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border border-gold/20 bg-[linear-gradient(135deg,_rgba(212,160,23,0.14),_rgba(255,255,255,0.03))] px-8 py-14 text-center md:px-16">
              <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">Special Offers · Coming Soon</p>
              <h2 className="mt-4 font-serif text-3xl text-white md:text-4xl">No Discounts Available Now</h2>
              <p className="mx-auto mt-3 max-w-lg text-white/70">
                Seasonal offers and launch discounts will be updated here soon.
              </p>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}
