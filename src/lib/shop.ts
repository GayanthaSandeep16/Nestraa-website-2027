import type { Product, ProductVariant } from '../data/products'

export const formatPrice = (price: number) => `LKR ${price.toLocaleString('en-LK')}`

// Pack sizes in the order set in the admin dashboard (smallest first, e.g. 50g).
export const variantsOf = (product: Product): ProductVariant[] => product.variants ?? []

export const isAvailable = (product: Product) => variantsOf(product).some((variant) => variant.inStock)

// The size shown on the shop card: the first listed size, which sets the "from" price.
export const cardVariant = (product: Product): ProductVariant | undefined => variantsOf(product)[0]

// The size selected when the preview opens: the first one that can be ordered.
export const defaultVariant = (product: Product): ProductVariant | undefined =>
  variantsOf(product).find((variant) => variant.inStock) ?? variantsOf(product)[0]
