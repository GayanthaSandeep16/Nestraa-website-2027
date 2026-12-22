import { Component, useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useAction, useMutation, useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { AdminSessionContext, errorMessage, isUnauthorized, readToken, writeToken } from './session'
import { Button, Icon, Spinner, icons } from './ui'
import OverviewPage from './pages/OverviewPage'
import HomeSettingsPage from './pages/HomeSettingsPage'
import ProductsPage, { type AdminProduct } from './pages/ProductsPage'
import ProductEditor from './pages/ProductEditor'
import EnquiriesPage from './pages/EnquiriesPage'
import ShopAdminPage from './pages/ShopAdminPage'

export type AdminSection = 'overview' | 'home' | 'products' | 'shop' | 'enquiries'

const navItems: { id: AdminSection; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: icons.overview },
  { id: 'home', label: 'Home Page', icon: icons.home },
  { id: 'products', label: 'Products', icon: icons.products },
  { id: 'shop', label: 'Shop', icon: icons.shop },
  { id: 'enquiries', label: 'Enquiries', icon: icons.enquiries }
]

interface AdminAppProps {
  onExit: () => void
}

// The admin dashboard at /admin. The password is checked on the Convex server
// (convex/adminAuth.ts), which returns a session token used for every change.
export default function AdminApp({ onExit }: AdminAppProps) {
  const [token, setToken] = useState<string | null>(readToken)
  const logoutMutation = useMutation(api.adminAuth.logout)

  const logout = useCallback(() => {
    if (token) void logoutMutation({ token }).catch(() => undefined)
    writeToken(null)
    setToken(null)
  }, [token, logoutMutation])

  if (!token) {
    return (
      <LoginScreen
        onExit={onExit}
        onLogin={(newToken) => {
          writeToken(newToken)
          setToken(newToken)
        }}
      />
    )
  }

  return (
    <AdminSessionContext.Provider value={{ token, logout }}>
      <SessionCheck token={token} onExpired={logout}>
        <Dashboard onExit={onExit} onLogout={logout} />
      </SessionCheck>
    </AdminSessionContext.Provider>
  )
}

// Logs out when the saved session has expired (sessions last 12 hours).
function SessionCheck({ token, onExpired, children }: { token: string; onExpired: () => void; children: ReactNode }) {
  const valid = useQuery(api.adminAuth.check, { token })

  useEffect(() => {
    if (valid === false) onExpired()
  }, [valid, onExpired])

  if (valid !== true) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }
  return <AdminErrorBoundary onUnauthorized={onExpired}>{children}</AdminErrorBoundary>
}

function Dashboard({ onExit, onLogout }: { onExit: () => void; onLogout: () => void }) {
  const [section, setSection] = useState<AdminSection>('overview')
  // undefined = product list, 'new' = adding, otherwise the product being edited.
  const [editing, setEditing] = useState<AdminProduct | 'new' | undefined>(undefined)
  const [menuOpen, setMenuOpen] = useState(false)

  const go = (next: AdminSection) => {
    setSection(next)
    setEditing(undefined)
    setMenuOpen(false)
    window.scrollTo({ top: 0 })
  }
  const addProduct = () => {
    setSection('products')
    setEditing('new')
    window.scrollTo({ top: 0 })
  }
  // Product pages open in a new tab so the dashboard stays where it was.
  const viewProduct = (slug: string) => window.open(`/products/${slug}`, '_blank', 'noopener')

  const renderSection = () => {
    switch (section) {
      case 'home':
        return <HomeSettingsPage />
      case 'products':
        return editing ? (
          <ProductEditor
            key={editing === 'new' ? 'new' : editing._id}
            product={editing === 'new' ? undefined : editing}
            onClose={() => setEditing(undefined)}
            onViewProduct={viewProduct}
            onOpenShop={() => go('shop')}
          />
        ) : (
          <ProductsPage onAdd={addProduct} onEdit={(product) => setEditing(product)} onViewProduct={viewProduct} />
        )
      case 'shop':
        return <ShopAdminPage />
      case 'enquiries':
        return <EnquiriesPage />
      case 'overview':
      default:
        return <OverviewPage onNavigate={go} onAddProduct={addProduct} />
    }
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        <img src="/assets/Logo/Nestraa-logo.png" alt="Nestraa" className="h-9 w-auto" />
        <div>
          <p className="font-serif text-lg leading-none text-slate-900">Nestraa</p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">Admin</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => go(item.id)}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              section === item.id ? 'bg-forest-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Icon path={item.icon} className="h-5 w-5" />
            {item.label}
          </button>
        ))}
      </nav>
      <div className="space-y-1 border-t border-slate-200 p-3">
        <button type="button" onClick={onExit} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
          <Icon path={icons.external} className="h-5 w-5" /> View website
        </button>
        <button type="button" onClick={onLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50">
          <Icon path={icons.logout} className="h-5 w-5" /> Log out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 [color-scheme:light]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-slate-200 bg-white lg:block">{sidebar}</aside>

      {/* Mobile top bar and slide-in menu */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2">
          <img src="/assets/Logo/Nestraa-logo.png" alt="Nestraa" className="h-8 w-auto" />
          <span className="font-semibold text-slate-900">Admin</span>
        </div>
        <button type="button" aria-label="Open menu" onClick={() => setMenuOpen(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100">
          <Icon path={icons.menu} />
        </button>
      </header>
      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">{sidebar}</aside>
        </div>
      ) : null}

      <main className="px-4 py-6 sm:px-6 lg:ml-64 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-6xl">{renderSection()}</div>
      </main>
    </div>
  )
}

function LoginScreen({ onLogin, onExit }: { onLogin: (token: string) => void; onExit: () => void }) {
  const login = useAction(api.adminAuth.login)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (checking || !username || !password) return
    setChecking(true)
    setError('')
    try {
      onLogin(await login({ username, password }))
    } catch (err) {
      setError(errorMessage(err))
      setPassword('')
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-16 font-sans [color-scheme:light]">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <img src="/assets/Logo/Nestraa-logo.png" alt="Nestraa" className="mx-auto h-14 w-auto" />
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">Admin Dashboard</h1>
          <p className="mt-1.5 text-sm text-slate-500">Enter your admin username and password to continue.</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <label htmlFor="admin-username" className="mb-1.5 block text-sm font-medium text-slate-700">
            Username
          </label>
          <input
            id="admin-username"
            type="text"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value)
              setError('')
            }}
            autoFocus
            autoComplete="username"
            placeholder="Enter username"
            className="mb-4 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-forest-600 focus:ring-4 focus:ring-forest-600/10"
          />
          <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-slate-700">
            Password
          </label>
          <div className="relative">
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError('')
              }}
              autoComplete="current-password"
              placeholder="Enter password"
              aria-invalid={Boolean(error)}
              className={`w-full rounded-xl border bg-white py-2.5 pl-3.5 pr-16 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
                error ? 'border-red-300 focus:ring-red-100' : 'border-slate-200 focus:border-forest-600 focus:ring-forest-600/10'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((show) => !show)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {error ? (
            <p role="alert" className="mt-2 text-sm text-red-600">
              {error}
            </p>
          ) : null}

          <Button type="submit" className="mt-5 w-full" disabled={checking || !username || !password}>
            {checking ? <Spinner className="h-4 w-4 border-white/30 border-t-white" /> : null}
            {checking ? 'Checking...' : 'Log in'}
          </Button>
        </form>

        <button type="button" onClick={onExit} className="mx-auto mt-6 block text-sm text-slate-500 hover:text-slate-800">
          &larr; Back to website
        </button>
      </div>
    </div>
  )
}

// Catches errors from admin queries (for example an expired session) instead of blanking the page.
class AdminErrorBoundary extends Component<{ children: ReactNode; onUnauthorized: () => void }, { error: unknown }> {
  state = { error: null as unknown }

  static getDerivedStateFromError(error: unknown) {
    return { error }
  }

  componentDidCatch(error: unknown) {
    if (isUnauthorized(error)) this.props.onUnauthorized()
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 [color-scheme:light]">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-semibold text-slate-900">Something went wrong</h1>
          <p className="mt-2 text-sm text-slate-500">{errorMessage(this.state.error)}</p>
          <Button className="mt-6" onClick={() => window.location.reload()}>
            Reload dashboard
          </Button>
        </div>
      </div>
    )
  }
}
