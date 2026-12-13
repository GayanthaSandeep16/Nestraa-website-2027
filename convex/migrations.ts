import { v } from 'convex/values'
import { internalMutation } from './_generated/server'

// Old seed image paths that never existed, mapped to the real optimized photos.
const imageFixes: Record<string, string> = {
  '/products/chilli-powder.png': '/assets/images/products/chili.webp',
  '/products/turmeric-powder.png': '/assets/images/products/turmeric.webp',
  '/products/ginger-powder.png': '/assets/images/products/ginger.webp',
  '/products/pepper-powder.png': '/assets/images/products/pepper.webp',
  '/products/cinnamon-powder.png': '/assets/images/products/cinnamon.webp',
  '/products/roasted-curry-powder.png': '/assets/images/products/roasted-curry.webp',
  '/products/heen-bovitiya.png': '/assets/images/products/heenbovitiya.webp'
}

const productOrder = [
  'chilli-powder',
  'turmeric-powder',
  'ginger-powder',
  'pepper-powder',
  'whole-black-pepper',
  'cinnamon-powder',
  'cinnamon-sticks',
  'roasted-curry-powder',
  'heen-bovitiya-powder'
]

// One-time clean-up of the first product seed: fixes categories ("Herbuls"),
// image paths, and sets publish state and display order.
// Run with: npx convex run migrations:normalizeProducts
export const normalizeProducts = internalMutation({
  args: {},
  returns: v.number(),
  handler: async (ctx) => {
    const docs = await ctx.db.query('products').take(200)
    let updated = 0
    for (const doc of docs) {
      const lower = doc.category.toLowerCase()
      const category = lower.startsWith('herb') ? 'Herbal' : lower === 'food' ? 'Food' : 'Spices'
      const position = productOrder.indexOf(doc.slug)
      await ctx.db.patch('products', doc._id, {
        category,
        image: imageFixes[doc.image] ?? doc.image,
        gallery: (doc.gallery ?? []).map((src) => imageFixes[src] ?? src),
        // Example links from the seed are placeholders, not real videos.
        cookingVideos: (doc.cookingVideos ?? []).filter((link) => !link.includes('EXAMPLE')),
        isPublished: doc.isPublished ?? true,
        sortOrder: doc.sortOrder ?? (position === -1 ? productOrder.length + updated : position + 1)
      })
      updated++
    }
    return updated
  }
})
