// Converts the large product PNGs into web-friendly WebP files next to the originals.
// Usage: node scripts/optimize-images.mjs
import { readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const dir = path.resolve('public/assets/images/products')
const files = (await readdir(dir)).filter((f) => f.toLowerCase().endsWith('.png'))

for (const file of files) {
  const input = path.join(dir, file)
  const output = input.replace(/\.png$/i, '.webp')
  await sharp(input)
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(output)
  const [before, after] = await Promise.all([stat(input), stat(output)])
  console.log(`${file}: ${(before.size / 1e6).toFixed(1)} MB -> ${(after.size / 1e3).toFixed(0)} KB`)
}
