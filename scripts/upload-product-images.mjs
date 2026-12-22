// Uploads the product photos in assets-src/web to Convex storage and points the products that
// used the old website file paths (/assets/images/products/<name>.webp) at the uploaded files.
// Safe to run again: photos nobody uses any more are deleted after upload.
// Usage: node scripts/upload-product-images.mjs          (dev deployment from .env.local)
//        node scripts/upload-product-images.mjs --prod   (production deployment)
import { execFileSync } from 'node:child_process'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

const prod = process.argv.includes('--prod')
const dir = path.resolve('assets-src/web')

const run = (fn, args = {}) => {
  const out = execFileSync('npx', ['convex', 'run', fn, JSON.stringify(args), ...(prod ? ['--prod'] : [])], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit']
  })
  return JSON.parse(out.trim().split('\n').pop())
}

console.log(`Uploading to the ${prod ? 'PRODUCTION' : 'dev'} deployment`)
for (const file of (await readdir(dir)).filter((f) => f.endsWith('.webp')).sort()) {
  const uploadUrl = run('migrations:newUploadUrl')
  const response = await fetch(uploadUrl, { method: 'POST', headers: { 'Content-Type': 'image/webp' }, body: await readFile(path.join(dir, file)) })
  if (!response.ok) throw new Error(`Upload of ${file} failed: ${response.status}`)
  const { storageId } = await response.json()
  const changed = run('migrations:attachImage', { path: `/assets/images/products/${file}`, storageId })
  console.log(`${file}: ${changed} product(s) now use the uploaded copy`)
}
