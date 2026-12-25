export type ProductCategory = 'Spices' | 'Food' | 'Herbal'

export type ProductVariant = { size: string; price: number; inStock: boolean; discountPercent?: number }

// Matches what convex/products.ts returns to the website. The list below is only a
// fallback shown for a moment while products load from Convex.
export type Product = {
  _id?: string
  slug: string
  name: string
  category: ProductCategory
  image: string
  heroTitle: string
  shortDescription: string
  tags: string[]
  descriptionTitle: string
  description: string[]
  usage: string[]
  ingredients: string[]
  storage: string[]
  nutrition: string[]
  proTip: string[]
  gallery: string[]
  cookingVideos: string[]
  recipes: string[]
  price?: number
  isPremium?: boolean
  discountActive?: boolean
  discountLabel?: string
  discountPercent?: number
  sizeType?: 'solid' | 'liquid'
  sizes?: string[]
  variants?: ProductVariant[]
  inShop?: boolean
  isPublished?: boolean
  sortOrder?: number
}
