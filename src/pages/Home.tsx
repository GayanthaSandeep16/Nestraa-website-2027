import { cardVariant, formatPrice } from '../lib/shop'
import { discountPercentOf, offerLabel, salePrice } from '../../convex/lib/pricing'
import { useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import HeroSection from '../components/home/HeroSection'
import LiveTicker from '../components/home/LiveTicker'
import PromoPopup from '../components/home/PromoPopup'
import ProductsSection from '../components/home/ProductsSection'
import CategoriesSection from '../components/home/CategoriesSection'
import OffersSection from '../components/home/OffersSection'
import CookingTipsSection from '../components/home/CookingTipsSection'
import EnquirySection from '../components/home/EnquirySection'
import type { Page } from '../lib/router'
import { categorySearch } from './OurProduct'
import type { Product, ProductCategory } from '../data/products'
import type { HomeProduct } from '../data/home'

interface HomePageProps {
  products: Product[]
  onNavigate?: (page: Page, query?: string) => void
  onViewProduct?: (slug: string) => void
  onBuyProduct: (slug: string) => void
}

// Card details for the rotating product cylinder.
function toHomeProduct(product: Product): HomeProduct {
  // `price` is the first pack size's price, so that size's discount applies.
  const variant = product.price ? { ...cardVariant(product), price: product.price } : undefined
  return {
    name: product.name,
    slug: product.slug,
    price: variant && formatPrice(salePrice(variant, product)),
    wasPrice: variant && discountPercentOf(product, variant) ? formatPrice(variant.price) : undefined,
    tag: offerLabel(product) ?? (product.isPremium ? 'Premium' : 'Available'),
    img: product.image
  }
}

export default function HomePage({ products, onNavigate, onViewProduct, onBuyProduct }: HomePageProps) {
  // Live bar text and the startup promotion are edited in the admin dashboard.
  const home = useQuery(api.site.getHome)

  const goToProducts = () => onNavigate?.('ourproduct')
  const goToShop = () => onNavigate?.('shop')
  const viewProduct = (slug?: string) => (slug && onViewProduct ? onViewProduct(slug) : goToProducts())
  const goToCategory = (category: ProductCategory) => onNavigate?.('ourproduct', categorySearch(category))

  return (
    <div className="bg-forest-900 font-sans text-white">
      {home ? <PromoPopup promo={home.promo} /> : null}
      <HeroSection onExplore={goToProducts} onShop={goToShop} />
      <LiveTicker items={home?.liveItems} />
      <ProductsSection products={products.map(toHomeProduct)} onViewProduct={viewProduct} onViewAll={goToProducts} />
      <CategoriesSection onExplore={goToCategory} />
      <OffersSection products={products.filter((product) => product.discountActive && product.inShop !== false)} onOpenProduct={onBuyProduct} />
      <CookingTipsSection />
      <EnquirySection />
    </div>
  )
}
