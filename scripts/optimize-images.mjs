// Converts the large product PNGs in assets-src/products (neither folder is committed or part of the site build)
// into web-friendly WebP files in assets-src/web. Upload those with scripts/upload-product-images.mjs.
// Usage: node scripts/optimize-images.mjs
import { readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const dir = path.resolve('assets-src/products')
const outDir = path.resolve('assets-src/web')
const files = (await readdir(dir)).filter((f) => f.toLowerCase().endsWith('.png'))

for (const file of files) {
  const input = path.join(dir, file)
  const output = path.join(outDir, file.replace(/\.png$/i, '.webp'))
  await sharp(input)
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(output)
  const [before, after] = await Promise.all([stat(input), stat(output)])
  console.log(`${file}: ${(before.size / 1e6).toFixed(1)} MB -> ${(after.size / 1e3).toFixed(0)} KB`)
}
