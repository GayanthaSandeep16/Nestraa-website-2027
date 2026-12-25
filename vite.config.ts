import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { ConvexHttpClient } from 'convex/browser'
import { api } from './convex/_generated/api.js'
import { contactInfo } from './src/data/home'
import { absoluteUrl, pageMeta, SITE, type PageMeta } from './src/lib/seo'
import { salePrice } from './convex/lib/pricing'
import type { Product } from './src/data/products'

const escape = (text: string) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const paragraphs = (items: string[]) => items.map((item) => `<p>${escape(item)}</p>`).join('')
const section = (heading: string, items: string[]) => (items.length ? `<h2>${heading}</h2>${paragraphs(items)}` : '')
const link = (href: string, text: string) => `<a href="${escape(href)}">${escape(text)}</a>`
const priceList = (product: Product) =>
  product.inShop === false
    ? []
    : (product.variants ?? []).filter((v) => v.price > 0).map((v) => `${v.size}: Rs. ${salePrice(v, product)}${v.inStock ? '' : ' (out of stock)'}`)

// The text crawlers read before (or without) running JavaScript. React replaces it on load.
function body(path: string, products: Product[]) {
  const product = products.find((item) => path.endsWith(`/${item.slug}`))
  const nav = `<nav>${link('/', 'Home')} ${link('/products', 'Our Products')} ${link('/shop', 'Shop')}</nav>`
  const contact = `<h2>Contact Nestraa</h2><p>${escape(`${contactInfo.address}. Phone ${contactInfo.phone}. Email ${contactInfo.email}.`)}</p>`
  const content = product
    ? `<h1>${escape(product.name)}</h1>${paragraphs([product.shortDescription])}` +
      (product.image ? `<img src="${escape(product.image)}" alt="${escape(product.name)}" width="320">` : '') +
      section('Description', product.description) +
      section('How to use', product.usage) +
      section('Ingredients', product.ingredients) +
      section('Nutrition (per 100g)', product.nutrition) +
      section('Storage', product.storage) +
      section('Tips', product.proTip) +
      section('Recipes', product.recipes) +
      section('Price', priceList(product)) +
      (product.inShop === false ? '' : `<p>${link(`/shop/${product.slug}`, `Buy ${product.name}`)}</p>`)
    : `<h1>${path === '/shop' ? 'Buy Ceylon spices online' : path === '/products' ? 'Our products' : 'Authentic Sri Lankan spices, herbs and natural goodness'}</h1>` +
      `<p>Nestraa makes spices, herbal products and natural food products in Haldummulla, Uva Province, Sri Lanka, for home and restaurant use. Retail packs and bulk orders are available.</p>` +
      `<ul>${products.map((p) => `<li>${link(`/products/${p.slug}`, p.name)}: ${escape(p.shortDescription)} ${escape(priceList(p).join(', '))}</li>`).join('')}</ul>`
  return `<main style="max-width:48rem;margin:0 auto;padding:2rem;color:#fff;background:#03110a">${nav}${content}${contact}</main>`
}

function render(shell: string, meta: PageMeta, content: string) {
  const url = escape(SITE + meta.path)
  const head = [
    `<title>${escape(meta.title)}</title>`,
    `<meta name="description" content="${escape(meta.description)}" />`,
    meta.noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:title" content="${escape(meta.title)}" />`,
    `<meta property="og:description" content="${escape(meta.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${escape(meta.image)}" />`,
    ...(meta.jsonLd ?? []).map((data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`)
  ].join('\n    ')
  return shell.replace('</head>', () => `    ${head}\n  </head>`).replace('<div id="root"></div>', () => `<div id="root">${content}</div>`)
}

// After the build: one HTML file per page, plus sitemap.xml and llms.txt, from the live products.
// Product changes made in the admin dashboard reach these files on the next deploy.
function prerender(convexUrl: string): Plugin {
  let outDir = 'dist'
  return {
    name: 'prerender-seo',
    apply: 'build',
    configResolved: (config) => {
      outDir = join(config.root, config.build.outDir)
    },
    async closeBundle() {
      if (!convexUrl) throw new Error('VITE_CONVEX_URL is not set, so product pages cannot be generated.')
      const products: Product[] = await new ConvexHttpClient(convexUrl).query(api.products.list)

      const write = (file: string, text: string) => {
        mkdirSync(dirname(join(outDir, file)), { recursive: true })
        writeFileSync(join(outDir, file), text)
      }
      // index.html without the page-specific tags, which are written per page below.
      const shell = readFileSync(join(outDir, 'index.html'), 'utf8').replace(
        /\s*(<title>[\s\S]*?<\/title>|<(meta\s+(name="description"|property="og:(title|description|url|image)")|link rel="canonical")[\s\S]*?\/>)/g,
        ''
      )
      // Served for every address without its own file (see vercel.json); the app fills in the <head>.
      write('app.html', shell.replace('</head>', '  <title>Nestraa</title>\n  </head>'))

      const indexed = ['/', '/products', '/shop', ...products.map((p) => `/products/${p.slug}`)]
      const shopPages = products.filter((p) => p.inShop !== false).map((p) => `/shop/${p.slug}`)
      for (const path of [...indexed, ...shopPages, '/cart']) {
        write(path === '/' ? 'index.html' : `${path.slice(1)}/index.html`, render(shell, pageMeta(path, products), path === '/cart' ? '' : body(path, products)))
      }

      write(
        'sitemap.xml',
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexed.map((path) => `  <url><loc>${escape(SITE + path)}</loc></url>`).join('\n')}\n</urlset>\n`
      )
      write(
        'llms.txt',
        [
          '# Nestraa',
          '',
          `> ${pageMeta('/', products).description}`,
          '',
          `Address: ${contactInfo.address}. Phone: ${contactInfo.phone}. Email: ${contactInfo.email}.`,
          '',
          '## Products',
          '',
          ...products.map((p) => `- [${p.name}](${absoluteUrl(`/products/${p.slug}`)}): ${p.shortDescription} ${priceList(p).join(', ')}`.trim()),
          ''
        ].join('\n')
      )
      console.log(`prerender: ${indexed.length + shopPages.length + 1} pages for ${products.length} products`)
    }
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), prerender(loadEnv(mode, process.cwd()).VITE_CONVEX_URL)]
}))
