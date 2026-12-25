import { useEffect, useState } from 'react'
import { buildPath, inApp, type Page } from '../lib/router'
import { useCart } from '../lib/cart'

type NavItem = {
  label: string
  page: Exclude<Page, 'productviewer' | 'shopitem'>
}

const navItems: NavItem[] = [
  { label: 'Home', page: 'home' },
  { label: 'Our Products', page: 'ourproduct' },
  { label: 'Shop', page: 'shop' },
]

interface NavbarProps {
  activePage: Page
  onNavigate: (page: Page) => void
  // Always shows the dark bar, for pages with a light background.
  solid?: boolean
}

export default function Navbar({ activePage, onNavigate, solid = false }: NavbarProps) {
  // A product's shop page keeps "Shop" highlighted.
  const isActive = (page: Page) => activePage === page || (page === 'shop' && activePage === 'shopitem')
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const cartCount = useCart().reduce((sum, item) => sum + item.quantity, 0)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navigate = (page: Page) => {
    setMenuOpen(false)
    onNavigate(page)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6">
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-6 rounded-full border px-4 py-2.5 transition-all duration-500 sm:px-6 ${
          scrolled || menuOpen || solid
            ? 'border-white/10 bg-forest-950/85 shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-md'
            : 'border-transparent bg-transparent'
        }`}
      >
        <a href={buildPath('home')}
            onClick={inApp(() => navigate('home'))} className="flex items-center gap-3">
          <img src="/assets/Logo/Nestraa-logo.png" alt="Nestraa Logo" className="h-10 w-auto" />
          <span className="font-serif text-xl tracking-tight text-white">Nestraa</span>
        </a>

        <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 text-sm md:flex">
          {navItems.map((item) => (
            <a
              key={item.page}
              href={buildPath(item.page)}
              onClick={inApp(() => navigate(item.page))}
              className={`rounded-full px-5 py-2 font-medium transition-colors duration-300 ${
                isActive(item.page)
                  ? 'bg-gold text-forest-950 shadow-[0_6px_20px_rgba(212,160,23,0.35)]'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
        {/* "Order Now" is only shown on the home page; a spacer keeps the menu centred elsewhere */}
        {activePage === 'home' ? (
          <a
            href={buildPath('shop')}
            onClick={inApp(() => navigate('shop'))}
            className="hidden rounded-full border border-gold/40 px-5 py-2 text-sm font-semibold text-gold-light transition hover:bg-gold hover:text-forest-950 md:inline-flex"
          >
            Order Now
          </a>
        ) : (
          <span aria-hidden="true" className="hidden w-[120px] md:block" />
        )}

        <button
          type="button"
          onClick={() => navigate('cart')}
          aria-label={`Cart, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
          className={`relative flex h-11 w-11 items-center justify-center rounded-full border text-white ${activePage === 'cart' ? 'border-gold bg-gold/20' : 'border-white/15'}`}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 4h2l2.4 11h10.2L20 7H6M9 20h.01M17 20h.01" />
          </svg>
          {cartCount ? (
            <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-gold px-1 text-center text-xs font-bold leading-5 text-forest-950">{cartCount}</span>
          ) : null}
        </button>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white md:hidden"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
        </div>
      </div>

      {menuOpen ? (
        <nav className="mx-auto mt-2 max-w-7xl rounded-3xl border border-white/10 bg-forest-950/95 p-3 shadow-2xl md:hidden">
          {navItems.map((item) => (
            <a
              key={item.page}
              href={buildPath(item.page)}
              onClick={inApp(() => navigate(item.page))}
              className={`block w-full rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                isActive(item.page) ? 'bg-gold text-forest-950' : 'text-white/80 hover:bg-white/5'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      ) : null}
    </header>
  )
}
