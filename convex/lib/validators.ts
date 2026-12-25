import { v } from 'convex/values'

export const deliveryValidator = v.object({
  fee: v.optional(v.number()),
  rules: v.array(
    v.object({
      packs: v.number(),
      size: v.string(),
      category: v.union(v.literal('All'), v.literal('Spices'), v.literal('Food'), v.literal('Herbal'))
    })
  )
})

export const orderValidator = v.object({
  items: v.array(
    v.object({
      slug: v.string(),
      name: v.string(),
      size: v.optional(v.string()),
      quantity: v.number(),
      // Missing when the product has no price yet.
      unitPrice: v.optional(v.number()),
      lineTotal: v.optional(v.number())
    })
  ),
  subtotal: v.number(),
  // Missing when the team still has to confirm the delivery charge.
  deliveryFee: v.optional(v.number()),
  total: v.number()
})
