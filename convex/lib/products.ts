import { ConvexError, v, type Infer } from 'convex/values'
import type { Doc } from '../_generated/dataModel'
import { cleanUrl } from './url'

export const categoryValidator = v.union(v.literal('Spices'), v.literal('Food'), v.literal('Herbal'))
export type Category = Infer<typeof categoryValidator>

export const variantValidator = v.object({
  size: v.string(),
  price: v.number(),
  inStock: v.boolean(),
  // This size's own percent off; 0 means none. Without it the product's discount applies.
  discountPercent: v.optional(v.number())
})
export type Variant = Infer<typeof variantValidator>

// Everything the product editor in the admin dashboard can change.
// Prices, pack sizes, stock and offers are edited separately in Admin → Shop (see `shopPricingInput`).
export const productInput = v.object({
  slug: v.string(),
  name: v.string(),
  category: categoryValidator,
  image: v.string(),
  heroTitle: v.string(),
  shortDescription: v.string(),
  tags: v.array(v.string()),
  descriptionTitle: v.string(),
  description: v.array(v.string()),
  usage: v.array(v.string()),
  ingredients: v.array(v.string()),
  storage: v.array(v.string()),
  nutrition: v.array(v.string()),
  proTip: v.array(v.string()),
  gallery: v.array(v.string()),
  cookingVideos: v.array(v.string()),
  recipes: v.array(v.string()),
  isPremium: v.boolean(),
  isPublished: v.boolean()
})

// Everything Admin → Shop can change on a product.
export const shopPricingInput = v.object({
  sizeType: v.union(v.literal('solid'), v.literal('liquid')),
  variants: v.array(variantValidator),
  discountActive: v.boolean(),
  discountLabel: v.optional(v.string()),
  discountPercent: v.optional(v.number()),
  inShop: v.boolean()
})

export type ProductInput = Infer<typeof productInput>

function toCategory(value: string): Category {
  const lower = value.toLowerCase()
  if (lower.startsWith('herb')) return 'Herbal'
  if (lower === 'food') return 'Food'
  return 'Spices'
}

// Fills defaults for older documents so the website always gets a complete product.
export function toPublicProduct(doc: Doc<'products'>) {
  return {
    _id: doc._id,
    slug: doc.slug,
    name: doc.name,
    category: toCategory(doc.category),
    image: doc.image,
    heroTitle: doc.heroTitle || doc.name,
    shortDescription: doc.shortDescription ?? '',
    tags: doc.tags ?? [],
    descriptionTitle: doc.descriptionTitle ?? '',
    description: doc.description ?? [],
    usage: doc.usage ?? [],
    ingredients: doc.ingredients ?? [],
    storage: doc.storage ?? [],
    nutrition: doc.nutrition ?? [],
    proTip: doc.proTip ?? [],
    gallery: doc.gallery ?? [],
    cookingVideos: doc.cookingVideos ?? [],
    recipes: doc.recipes ?? [],
    price: doc.price,
    isPremium: doc.isPremium ?? false,
    discountActive: doc.discountActive ?? false,
    discountLabel: doc.discountLabel,
    discountPercent: doc.discountPercent,
    sizeType: doc.sizeType ?? 'solid',
    sizes: doc.sizes ?? [],
    variants: doc.variants ?? legacyVariants(doc),
    inShop: doc.inShop ?? true,
    isPublished: doc.isPublished ?? true,
    sortOrder: doc.sortOrder ?? 0
  }
}

// Products saved before sizes had their own prices: the single price belongs to the first size.
function legacyVariants(doc: Doc<'products'>): Variant[] {
  const size = doc.sizes?.[0]
  return size && doc.price !== undefined ? [{ size, price: doc.price, inStock: true }] : []
}

export function normalizeSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const clean = (items: string[]) => items.map((item) => item.trim()).filter(Boolean)

// Trims sizes, drops empty rows and rejects duplicate sizes or invalid prices.
export function cleanVariants(input: Variant[]) {
  const variants = input
    .map((variant) => ({ ...variant, size: variant.size.trim() }))
    .filter((variant) => variant.size)
  const seen = new Set<string>()
  for (const variant of variants) {
    const key = variant.size.toLowerCase()
    if (seen.has(key)) throw new ConvexError(`The size "${variant.size}" is listed twice.`)
    seen.add(key)
    if (!Number.isFinite(variant.price) || variant.price < 0) {
      throw new ConvexError(`Please enter a valid price for ${variant.size}.`)
    }
    const percent = variant.discountPercent
    if (percent !== undefined && !(Number.isInteger(percent) && percent >= 0 && percent <= 90)) {
      throw new ConvexError(`Please enter a discount from 0 to 90 percent for ${variant.size}.`)
    }
  }
  return variants
}

// Trims text and drops empty list entries before saving.
export function cleanProductInput(input: ProductInput): ProductInput {
  return {
    ...input,
    slug: normalizeSlug(input.slug || input.name),
    name: input.name.trim(),
    image: cleanUrl(input.image, 'The product image'),
    heroTitle: input.heroTitle.trim(),
    shortDescription: input.shortDescription.trim(),
    descriptionTitle: input.descriptionTitle.trim(),
    tags: clean(input.tags),
    description: clean(input.description),
    usage: clean(input.usage),
    ingredients: clean(input.ingredients),
    storage: clean(input.storage),
    nutrition: clean(input.nutrition),
    proTip: clean(input.proTip),
    gallery: clean(input.gallery).map((url) => cleanUrl(url, 'Gallery image links')),
    cookingVideos: clean(input.cookingVideos).map((url) => cleanUrl(url, 'Cooking video links')),
    recipes: clean(input.recipes)
  }
}
