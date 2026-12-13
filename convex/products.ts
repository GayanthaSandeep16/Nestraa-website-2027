import { ConvexError, v } from 'convex/values'
import { mutation, query } from './_generated/server'
import { requireAdmin } from './lib/auth'
import { cleanProductInput, productInput, toPublicProduct } from './lib/products'

const MAX_PRODUCTS = 200

// ---------- Public (website) ----------

// Published products for the Our Products page and the home page, in dashboard order.
export const list = query({
  args: {},
  handler: async (ctx) => {
    const docs = await ctx.db.query('products').withIndex('by_sortOrder').take(MAX_PRODUCTS)
    return docs.map(toPublicProduct).filter((product) => product.isPublished)
  }
})

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const doc = await ctx.db
      .query('products')
      .withIndex('by_slug', (q) => q.eq('slug', args.slug.toLowerCase()))
      .first()
    if (!doc) return null
    const product = toPublicProduct(doc)
    return product.isPublished ? product : null
  }
})

// ---------- Admin dashboard ----------

// All products, including hidden ones.
export const adminList = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    const docs = await ctx.db.query('products').withIndex('by_sortOrder').take(MAX_PRODUCTS)
    return docs.map(toPublicProduct)
  }
})

// Creates a product (no id) or updates an existing one.
export const save = mutation({
  args: { token: v.string(), id: v.optional(v.id('products')), product: productInput },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    const product = cleanProductInput(args.product)

    if (!product.name) throw new ConvexError('Product name is required.')
    if (!product.slug) throw new ConvexError('Product link (slug) is required.')

    const sameSlug = await ctx.db
      .query('products')
      .withIndex('by_slug', (q) => q.eq('slug', product.slug))
      .first()
    if (sameSlug && sameSlug._id !== args.id) {
      throw new ConvexError(`Another product already uses the link "/products/${product.slug}".`)
    }

    if (args.id) {
      const existing = await ctx.db.get('products', args.id)
      if (!existing) throw new ConvexError('This product no longer exists.')
      await ctx.db.patch('products', args.id, product)
      return args.id
    }

    // New products go to the end of the list.
    const last = await ctx.db.query('products').withIndex('by_sortOrder').order('desc').first()
    return await ctx.db.insert('products', { ...product, sortOrder: (last?.sortOrder ?? 0) + 1 })
  }
})

export const setPublished = mutation({
  args: { token: v.string(), id: v.id('products'), isPublished: v.boolean() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    await ctx.db.patch('products', args.id, { isPublished: args.isPublished })
    return null
  }
})

// Swaps a product with its neighbour to move it up or down the list.
export const move = mutation({
  args: { token: v.string(), id: v.id('products'), direction: v.union(v.literal('up'), v.literal('down')) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    const current = await ctx.db.get('products', args.id)
    if (!current) return null
    const order = current.sortOrder ?? 0

    const neighbour =
      args.direction === 'up'
        ? await ctx.db
            .query('products')
            .withIndex('by_sortOrder', (q) => q.lt('sortOrder', order))
            .order('desc')
            .first()
        : await ctx.db
            .query('products')
            .withIndex('by_sortOrder', (q) => q.gt('sortOrder', order))
            .first()
    if (!neighbour) return null

    await ctx.db.patch('products', current._id, { sortOrder: neighbour.sortOrder ?? 0 })
    await ctx.db.patch('products', neighbour._id, { sortOrder: order })
    return null
  }
})

export const remove = mutation({
  args: { token: v.string(), id: v.id('products') },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    await ctx.db.delete('products', args.id)
    return null
  }
})
