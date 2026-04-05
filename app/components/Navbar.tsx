'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useState, useEffect } from 'react'

const links = [
  { label: 'Home',        href: '/' },
  { label: 'Our Spices',  href: '/products' },
  { label: 'Why Nestraa', href: '/#why-us' },
  { label: 'Contact',     href: '/#contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen]         = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  const navBg    = scrolled ? 'bg-white shadow-sm' : 'bg-transparent'
  const textColor = scrolled ? 'text-brand-green-dark' : 'text-white'

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${navBg}`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center">
          <Image
            src="/Nestraa-logo.png"
            alt="Nestraa Logo"
            width={120}
            height={40}
            className="h-10 w-auto object-contain"
          />
        </Link>
        <div className={`hidden md:flex items-center gap-10 ${textColor}`}>
          {links.map(l => (
            <Link key={l.href} href={l.href} className="nav-link">
              {l.label}
            </Link>
          ))}
        </div>
        <button onClick={() => setOpen(p => !p)} className={`md:hidden p-2 ${textColor}`} aria-label="menu">
          <span className={`block w-6 h-0.5 mb-1.5 transition-all ${scrolled ? 'bg-brand-green-dark' : 'bg-white'} ${open ? 'rotate-45 translate-y-2' : ''}`} />
          <span className={`block w-6 h-0.5 mb-1.5 transition-all ${scrolled ? 'bg-brand-green-dark' : 'bg-white'} ${open ? 'opacity-0' : ''}`} />
          <span className={`block w-6 h-0.5 transition-all ${scrolled ? 'bg-brand-green-dark' : 'bg-white'} ${open ? '-rotate-45 -translate-y-2' : ''}`} />
        </button>
      </div>
      {open && (
        <div className="md:hidden bg-white px-6 py-5 flex flex-col gap-4 shadow-lg">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="text-brand-green-dark hover:text-brand-gold font-medium text-sm py-1"
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  )
}
