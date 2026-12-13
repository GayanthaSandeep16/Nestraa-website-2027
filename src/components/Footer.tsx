import type { Page } from '../lib/router'
const contactItems = [
  { label: 'Contact No', value: '+94 770 802 174' },
  { label: 'Email', value: 'info.nestraa@gmail.com' },
  { label: 'Address', value: 'Manthenna, Kirawanagama, Haldummulla, Sri Lanka' }
]

const socialLinks = [
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/share/1DBcWYxNts/',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
        <path d="M13.5 20v-7h2.4l.3-2.8h-2.7V3.7c0-.8.2-1.4 1.4-1.4h1.5V.1c-.3 0-1.1-.1-2.1-.1-2.1 0-3.5 1.3-3.5 3.7v2.1H8v2.8h2.4v7h3.1Z" />
      </svg>
    )
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/nestraa.lk?igsh=cmd2cDVxNDJhbW1x',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-[1.8]">
        <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    )
  },
  {
    label: 'TikTok',
    href: 'https://www.tiktok.com/@nestraa_25?_r=1&_t=ZS-97kFWnvm1J6',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
        <path d="M15.6 2h2.3c.4 2.3 1.7 3.6 4 4.3v2.7c-1.6-.2-3-.6-4.4-1.3v6.7a5.8 5.8 0 1 1-5.8-5.8c.3 0 .6 0 .8.1v2.8a3.2 3.2 0 1 0 2.2 3.1V2Z" />
      </svg>
    )
  }
]

interface FooterProps {
  onNavigate: (page: Page) => void
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="relative overflow-hidden border-t border-white/5 bg-forest-950 px-6 pb-10 pt-20 text-slate-300">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[48rem] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div className="flex items-center gap-3">
              <img src="/assets/Logo/Nestraa-logo.png" alt="Nestraa Logo" className="h-12 w-auto" />
              <span className="font-serif text-2xl text-white">Nestraa</span>
            </div>
            <h3 className="mt-6 max-w-lg font-serif text-3xl leading-snug text-white md:text-4xl">
              Stay connected with our products and updates.
            </h3>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/55">
              We bring premium Sri Lankan spice and herbal products directly to your kitchen and business.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {socialLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={item.label}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-gold-light transition duration-300 hover:-translate-y-1 hover:border-gold hover:bg-gold hover:text-forest-950"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
              <h4 className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">Contact</h4>
              <ul className="mt-5 space-y-4 text-sm">
                {contactItems.map((item) => (
                  <li key={item.label}>
                    <span className="block text-xs text-white/40">{item.label}</span>
                    <span className="text-white/85">{item.value}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
              <h4 className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">Explore</h4>
              <ul className="mt-5 space-y-3 text-sm">
                {(
                  [
                    { label: 'Home', page: 'home' },
                    { label: 'Our Products', page: 'ourproduct' },
                    { label: 'Shop', page: 'shop' }
                  ] as const
                ).map((link) => (
                  <li key={link.page}>
                    <button
                      type="button"
                      onClick={() => onNavigate(link.page)}
                      className="text-white/75 transition hover:text-gold-light"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-sm leading-6 text-white/45">
                Keep up with fresh launches, stories, and community updates from Nestraa.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-sm text-white/40 sm:flex-row">
          <span>&copy; 2026 Nestraa. All rights reserved.</span>
          {/* The admin dashboard is reached only by typing /admin in the address bar. */}
          <span>Built by Nestraa Co ICT department</span>
        </div>
      </div>
    </footer>
  )
}
