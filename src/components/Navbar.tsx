type Page = 'home' | 'ourproduct' | 'shop' | 'productviewer' | 'admin'

type NavItem = {
  label: string
  page: 'home' | 'ourproduct' | 'shop'
}

const navItems: NavItem[] = [
  { label: 'Home', page: 'home' },
  { label: 'Our Products', page: 'ourproduct' },
  { label: 'Shop', page: 'shop' }
]

interface NavbarProps {
  activePage: Page
  onNavigate: (page: Page) => void
}

export default function Navbar({ activePage, onNavigate }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/95 px-6 py-4 shadow-2xl backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <img src="/assets/Logo/Nestraa-logo.png" alt="Nestraa Logo" className="h-12 w-auto" />
          <span className="text-lg font-semibold text-white tracking-[0.08em]">Nestraa</span>
        </div>

        <nav className="hidden md:flex items-center gap-4 text-sm font-medium text-slate-200">
          {navItems.map((item) => (
            <button
              key={item.page}
              type="button"
              onClick={() => onNavigate(item.page)}
              className={`rounded-full border px-4 py-2 transition duration-200 ${
                activePage === item.page
                  ? 'border-[#D4A017] bg-[#D4A017] text-slate-950 shadow-lg'
                  : 'border-white/10 text-slate-200 hover:border-[#D4A017] hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button className="inline-flex items-center rounded-full bg-[#D4A017] px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-[#b8860b]">
          Live
        </button>
      </div>
    </header>
  )
}
