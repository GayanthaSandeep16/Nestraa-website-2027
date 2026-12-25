import { useCallback, useEffect, useState, type MouseEvent } from 'react'

export type Page = 'home' | 'ourproduct' | 'shop' | 'shopitem' | 'productviewer' | 'cart' | 'admin'

// Public URLs for each page. Product pages live at /products/<slug>, e.g.
// https://www.nestraa.lk/products/chilli-powder (used by the packaging QR codes).
// Shop pages for buying a product live at /shop/<slug>.
const pagePaths: Record<Exclude<Page, 'productviewer' | 'shopitem'>, string> = {
  home: '/',
  ourproduct: '/products',
  shop: '/shop',
  cart: '/cart',
  admin: '/admin'
}

type Route = { page: Page; slug?: string }

export function parsePath(pathname: string): Route {
  const parts = pathname.toLowerCase().split('/').filter(Boolean)

  if (parts[0] === 'products') {
    return parts[1] ? { page: 'productviewer', slug: decodeURIComponent(parts[1]) } : { page: 'ourproduct' }
  }
  if (parts[0] === 'shop') {
    return parts[1] ? { page: 'shopitem', slug: decodeURIComponent(parts[1]) } : { page: 'shop' }
  }
  if (parts[0] === 'cart') return { page: 'cart' }
  if (parts[0] === 'admin') return { page: 'admin' }
  return { page: 'home' }
}

export function buildPath(page: Page, slug?: string) {
  if (page === 'productviewer') return slug ? `/products/${slug}` : pagePaths.ourproduct
  if (page === 'shopitem') return slug ? `/shop/${slug}` : pagePaths.shop
  return pagePaths[page]
}

// For <a href> links that navigate inside the app; new-tab clicks keep working.
export const inApp = (go: () => void) => (event: MouseEvent) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  go()
}

// Keeps the active page, selected product and query string (e.g. ?category=spices)
// in sync with the browser address bar, so links and QR codes open the right page
// and the back button works.
export function useRoute(defaultSlug: string) {
  const [route, setRoute] = useState<Route>(() =>
    typeof window === 'undefined' ? { page: 'home' } : parsePath(window.location.pathname)
  )
  const [search, setSearch] = useState(() => (typeof window === 'undefined' ? '' : window.location.search))
  const [selectedProductSlug, setSelectedProductSlug] = useState(route.slug ?? defaultSlug)

  useEffect(() => {
    const onPopState = () => {
      const next = parsePath(window.location.pathname)
      setRoute(next)
      setSearch(window.location.search)
      if (next.slug) setSelectedProductSlug(next.slug)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    const url = buildPath(route.page, selectedProductSlug) + search
    if (window.location.pathname + window.location.search !== url) {
      window.history.pushState(null, '', url)
    }
  }, [route.page, selectedProductSlug, search])

  // `query` is an optional query string such as "?category=spices".
  const setActivePage = useCallback((page: Page, query = '') => {
    setRoute({ page })
    setSearch(query)
  }, [])

  // Changes the query string on the current page without adding a history entry.
  const replaceSearch = useCallback((query: string) => {
    window.history.replaceState(null, '', window.location.pathname + query)
    setSearch(query)
  }, [])

  return { activePage: route.page, setActivePage, search, replaceSearch, selectedProductSlug, setSelectedProductSlug }
}
