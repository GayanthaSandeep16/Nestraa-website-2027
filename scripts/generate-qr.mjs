// Creates a QR code (PNG + SVG) for every product page, plus a list of all links.
// Usage: node scripts/generate-qr.mjs [baseUrl]
// Default base URL is the live domain; pass e.g. http://localhost:5173 for local testing.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import QRCode from 'qrcode'

const baseUrl = (process.argv[2] || 'https://www.nestraa.lk').replace(/\/$/, '')
const isLive = baseUrl === 'https://www.nestraa.lk'
const outDir = path.resolve(isLive ? 'qr-codes' : 'qr-codes/local')

// Product slugs and names come straight from the product data, so new products are picked up automatically.
const source = await readFile(path.resolve('src/data/products.ts'), 'utf8')
const products = [...source.matchAll(/slug:\s*'([^']+)',\s*\n\s*name:\s*'([^']+)'/g)].map(([, slug, name]) => ({ slug, name }))

await mkdir(outDir, { recursive: true })

const lines = ['Product,Link,QR image']
for (const { slug, name } of products) {
  const url = `${baseUrl}/products/${slug}`
  const options = { errorCorrectionLevel: 'H', margin: 2, color: { dark: '#062f22', light: '#ffffff' } }
  await QRCode.toFile(path.join(outDir, `${slug}.png`), url, { ...options, width: 1024 })
  await writeFile(path.join(outDir, `${slug}.svg`), await QRCode.toString(url, { ...options, type: 'svg' }))
  lines.push(`${name},${url},${slug}.png`)
  console.log(`${name.padEnd(22)} ${url}`)
}

await writeFile(path.join(outDir, 'links.csv'), lines.join('\n') + '\n')
console.log(`\nSaved ${products.length} QR codes to ${path.relative(process.cwd(), outDir)}`)
