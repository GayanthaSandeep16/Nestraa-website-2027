// Page titles, descriptions and structured data. Used by the app (App.tsx) and by the
// build step that writes one HTML file per page (vite.config.ts), so both always agree.
import { salePrice } from '../../convex/lib/pricing'
import { contactInfo, socialLinks } from '../data/home'
import type { Product } from '../data/products'

export const SITE = 'https://www.nestraa.lk'
const LOGO = `${SITE}/assets/Logo/Nestraa-logo.png`

export const absoluteUrl = (url: string) => (url.startsWith('/') ? SITE + encodeURI(url) : url)

export type PageMeta = {
  path: string
  title: string
  description: string
  image: string
  noindex?: boolean
  jsonLd?: object[]
}

const clip = (text: string) => (text.length <= 160 ? text : `${text.slice(0, 157).replace(/\s+\S*$/, '')}...`)

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: 'Nestraa',
  url: `${SITE}/`,
  logo: LOGO,
  email: contactInfo.email,
  telephone: contactInfo.phone,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Manthenna, Kirawanagama',
    addressLocality: 'Haldummulla',
    addressRegion: 'Uva Province',
    addressCountry: 'LK'
  },
  sameAs: socialLinks
}

const breadcrumbs = (items: [name: string, path: string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    item: SITE + path
  }))
})

function productSchema(product: Product) {
  const path = `/products/${product.slug}`
  const offers = product.inShop === false ? [] : (product.variants ?? []).filter((v) => v.price > 0)
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.shortDescription || product.description.join(' '),
    image: product.image ? absoluteUrl(product.image) : undefined,
    category: product.category,
    brand: { '@type': 'Brand', name: 'Nestraa' },
    offers: offers.length
      ? offers.map((variant) => ({
          '@type': 'Offer',
          name: `${product.name} ${variant.size}`,
          price: salePrice(variant, product),
          priceCurrency: 'LKR',
          availability: `https://schema.org/${variant.inStock ? 'InStock' : 'OutOfStock'}`,
          url: SITE + path,
          seller: { '@id': `${SITE}/#organization` }
        }))
      : undefined
  }
}

const home: PageMeta = {
  path: '/',
  title: 'Nestraa | Ceylon Spices from Haldummulla, Sri Lanka',
  description:
    'Nestraa sells pure, freshly ground Ceylon spices, herbs and food products from Haldummulla, Sri Lanka. Order retail packs or ask about wholesale and export.',
  image: LOGO,
  jsonLd: [organization, { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Nestraa', url: `${SITE}/` }]
}

export function pageMeta(pathname: string, products: Product[]): PageMeta {
  const [section, slug] = pathname.toLowerCase().split('/').filter(Boolean)

  if (section === 'products' && !slug) {
    return {
      path: '/products',
      title: 'Ceylon Spices and Herbal Products | Nestraa Sri Lanka',
      description: 'Browse Nestraa spices, herbal products and food products from the highlands of Haldummulla, Sri Lanka.',
      image: LOGO,
      jsonLd: [organization, breadcrumbs([['Home', '/'], ['Products', '/products']])]
    }
  }
  if (section === 'shop' && !slug) {
    return {
      path: '/shop',
      title: 'Buy Ceylon Spices Online, Cash on Delivery | Nestraa',
      description: 'Order Nestraa spice, herbal and food packs online in Sri Lanka and pay cash on delivery.',
      image: LOGO,
      jsonLd: [organization, breadcrumbs([['Home', '/'], ['Shop', '/shop']])]
    }
  }
  if (section === 'products' || section === 'shop') {
    const product = products.find((item) => item.slug === slug)
    if (!product) return { ...home, path: pathname, title: 'Product not found | Nestraa', noindex: true, jsonLd: [] }
    // The shop page of a product points search engines at the main product page.
    return {
      path: `/products/${product.slug}`,
      title: `${product.name} from Sri Lanka${product.name.includes('Nestraa') ? '' : ' | Nestraa'}`,
      description: clip(product.shortDescription || product.description[0] || home.description),
      image: product.image ? absoluteUrl(product.image) : LOGO,
      jsonLd: [
        organization,
        productSchema(product),
        breadcrumbs([['Home', '/'], ['Products', '/products'], [product.name, `/products/${product.slug}`]])
      ]
    }
  }
  if (section === 'cart') return { ...home, path: '/cart', title: 'Your cart | Nestraa', noindex: true, jsonLd: [] }
  return home
}

// Keeps the <head> right while moving between pages inside the app.
export function applyMeta(meta: PageMeta) {
  const set = (selector: string, tag: 'meta' | 'link', attrs: Record<string, string>) => {
    const element = document.head.querySelector(selector) ?? document.head.appendChild(document.createElement(tag))
    for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value)
  }
  const url = SITE + meta.path
  document.title = meta.title
  set('meta[name="description"]', 'meta', { name: 'description', content: meta.description })
  set('meta[name="robots"]', 'meta', { name: 'robots', content: meta.noindex ? 'noindex' : 'index, follow' })
  set('link[rel="canonical"]', 'link', { rel: 'canonical', href: url })
  set('meta[property="og:title"]', 'meta', { property: 'og:title', content: meta.title })
  set('meta[property="og:description"]', 'meta', { property: 'og:description', content: meta.description })
  set('meta[property="og:url"]', 'meta', { property: 'og:url', content: url })
  set('meta[property="og:image"]', 'meta', { property: 'og:image', content: meta.image })
}
