import { useEffect } from 'react'
import { useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'
import Navbar from './pages/Navbar'
import HomePage from './pages/Home'
import OurProduct from './pages/OurProduct'
import Shop from './pages/Shop'
import ShopProduct from './pages/ShopProduct'
import Cart from './pages/Cart'
import ProductViewer from './pages/ProductViewer'
import Footer from './components/Footer'
import AdminApp from './admin/AdminApp'
import type { Product } from './data/products'
import { scrollToTop } from './lib/smoothScroll'
import { applyMeta, pageMeta } from './lib/seo'
import { buildPath, useRoute, type Page } from './lib/router'

// Pages whose header runs under the floating navbar (no top padding).
const fullBleedPages: Page[] = ['home', 'ourproduct', 'shop', 'shopitem']

export default function App() {
  const { activePage, setActivePage, search, replaceSearch, selectedProductSlug, setSelectedProductSlug } =
    useRoute('chilli-powder')

  useEffect(() => {
    scrollToTop()
  }, [activePage, selectedProductSlug])

  // Products and their photos are managed in the admin dashboard and stored in Convex.
  const remoteProducts = useQuery(api.products.list)
  const loading = remoteProducts === undefined
  const products: Product[] = remoteProducts ?? []

  // Product pages wait for the products, so they are never marked "not found" while loading.
  useEffect(() => {
    if (loading && (activePage === 'productviewer' || activePage === 'shopitem')) return
    if (activePage === 'admin') return
    applyMeta(pageMeta(buildPath(activePage, selectedProductSlug), products))
  }, [activePage, selectedProductSlug, remoteProducts])

  const viewProduct = (slug: string) => {
    setSelectedProductSlug(slug)
    setActivePage('productviewer')
  }
  const openShopProduct = (slug: string) => {
    setSelectedProductSlug(slug)
    setActivePage('shopitem')
  }

  // The admin area has its own layout, without the site navbar and footer.
  if (activePage === 'admin') {
    return <AdminApp onExit={() => setActivePage('home')} />
  }

  const renderPage = () => {
    switch (activePage) {
      case 'productviewer': {
        const product = products.find((item) => item.slug === selectedProductSlug)
        if (!product) {
          return loading ? <PageLoading /> : <ProductNotFound onBack={() => setActivePage('ourproduct')} />
        }
        return <ProductViewer product={product} onBack={() => setActivePage('ourproduct')} onBuy={openShopProduct} />
      }
      case 'shopitem': {
        const product = products.find((item) => item.slug === selectedProductSlug)
        if (!product) {
          return loading ? <PageLoading /> : <ProductNotFound onBack={() => setActivePage('shop')} />
        }
        return (
          <ShopProduct
            key={product.slug}
            product={product}
            products={products}
            onBack={() => setActivePage('shop')}
            onOpenProduct={openShopProduct}
            onViewDetails={viewProduct}
            onViewCart={() => setActivePage('cart')}
          />
        )
      }
      case 'shop':
        if (loading) return <PageLoading />
        return <Shop products={products} onOpenProduct={openShopProduct} />
      case 'cart':
        if (loading) return <PageLoading />
        return <Cart products={products} onContinue={() => setActivePage('shop')} onOpenProduct={openShopProduct} />
      case 'ourproduct':
        if (loading) return <PageLoading />
        return (
          <OurProduct products={products} onViewProduct={viewProduct} onBuy={openShopProduct} search={search} onSearchChange={replaceSearch} />
        )
      case 'home':
      default:
        return <HomePage products={products} onNavigate={setActivePage} onViewProduct={viewProduct} onBuyProduct={openShopProduct} />
    }
  }

  return (
    <div className="min-h-screen bg-forest-950 text-slate-50">
      <Navbar activePage={activePage} onNavigate={setActivePage} solid={activePage === 'shopitem'} />
      <main className={fullBleedPages.includes(activePage) ? '' : 'pt-24'}>{renderPage()}</main>
      {activePage === 'productviewer' ? null : <Footer onNavigate={setActivePage} />}
    </div>
  )
}

function PageLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center text-white/60">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-gold/30 border-t-gold" aria-label="Loading" />
    </div>
  )
}

function ProductNotFound({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">Product not found</p>
      <h1 className="mt-4 font-serif text-4xl text-white">We couldn&rsquo;t find that product</h1>
      <p className="mt-3 max-w-md text-white/60">It may have been renamed or is no longer available.</p>
      <button
        type="button"
        onClick={onBack}
        className="mt-8 rounded-full bg-gold px-7 py-3 text-sm font-bold text-forest-950 transition hover:bg-gold-light"
      >
        See all products
      </button>
    </div>
  )
}
