import Image from 'next/image'

const links = [
  { label: 'Home',        href: '#home' },
  { label: 'Our Spices',  href: '#spices' },
  { label: 'Why Nestraa', href: '#why-us' },
  { label: 'Contact',     href: '#contact' },
]

export default function Footer() {
  return (
    <footer className="bg-brand-green-dark text-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-16 pb-0">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pb-14 border-b border-white/10">
          <div>
            <Image 
              src="/Nestraa-logo.png" 
              alt="Nestraa Logo" 
              width={140} 
              height={46} 
              className="h-12 w-auto object-contain mb-2"
            />
            <p className="text-white/40 text-xs uppercase tracking-[0.3em] mb-5">Pure Ceylon Spices</p>
            <p className="text-white/40 text-xs leading-relaxed">
              Nestra (Private) Limited<br />
              Manthenna, Kirawanagama<br />
              Haldummulla, Sri Lanka
            </p>
          </div>
          <div>
            <p className="text-white/40 text-xs uppercase tracking-widest mb-5 font-body">Navigation</p>
            <ul className="space-y-3">
              {links.map(l => (
                <li key={l.href}>
                  <a href={l.href} className="text-white/60 hover:text-brand-gold transition-colors text-sm font-body">{l.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-white/40 text-xs uppercase tracking-widest mb-5 font-body">Contact</p>
            <div className="space-y-3 text-white/60 text-sm font-body">
              <p>+94 70 53 19 325</p>
              <p>+94 76 886 86 02</p>
              <a href="https://www.nestraa.lk" className="hover:text-brand-gold underline transition-colors block">www.nestraa.lk</a>
            </div>
          </div>
        </div>
        <p className="text-white/20 text-xs text-center py-6">
          © {new Date().getFullYear()} Nestra (Private) Limited. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
