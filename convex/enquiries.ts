import { mutation, query, type MutationCtx } from './_generated/server'
import { requireAdmin } from './lib/auth'
import { toPublicProduct } from './lib/products'
import { v } from 'convex/values'

import { enquiryTypes } from './lib/enquiryTypes'

const RATE_WINDOW_MS = 60 * 60 * 1000
const MAX_PER_WINDOW = 60

const limits = { name: 120, email: 200, phone: 40, type: 60, message: 5000, address: 500 }

function clean(value: string, field: keyof typeof limits) {
  const trimmed = value.trim()
  if (trimmed.length > limits[field]) {
    throw new Error(`${field} is too long (max ${limits[field]} characters).`)
  }
  return trimmed
}

async function checkRateLimit(ctx: MutationCtx) {
  // ponytail: one site-wide cap, so a flood can also block real visitors for up to an hour
  // (the form still emails the enquiry as a fallback). Per-IP limits would need an action/HTTP route.
  const since = Date.now() - RATE_WINDOW_MS
  const recent = await ctx.db
    .query('enquiries')
    .withIndex('by_creation_time',(q) => q.gt('_creationTime', since))
    .take(MAX_PER_WINDOW)
  if (recent.length >= MAX_PER_WINDOW) {
    throw new Error('We are receiving a lot of enquiries right now. Please try again later or call us.')
  }
}

function checkEmail(email: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email address.')
}

function checkPhone(phone: string) {
  if (!/^[+\d\s()-]{5,40}$/.test(phone)) throw new Error('Please enter a valid phone number.')
}

// Saves an enquiry from the website form. This is public so the site can call it
// without a login, so it only writes; there is deliberately no public query that
// returns enquiries, because that would expose customers' details to anyone.
export const submit = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    type: v.string(),
    message: v.string()
  },
  handler: async (ctx, args) => {
    await checkRateLimit(ctx)

    const name = clean(args.name, 'name')
    const email = clean(args.email, 'email')
    const phone = args.phone ? clean(args.phone, 'phone') : ''
    const type = clean(args.type, 'type')
    const message = clean(args.message, 'message')

    if (!name || !message) throw new Error('Name and enquiry are required.')
    checkEmail(email)
    if (phone) checkPhone(phone)
    if (!enquiryTypes.includes(type)) throw new Error('Please choose an enquiry type.')

    return await ctx.db.insert('enquiries', {
      name,
      email,
      phone: phone || undefined,
      type,
      message,
      status: 'new'
    })
  }
})

// A cash-on-delivery order from the shop. It is saved as an enquiry of type "Order" for the team
// to call back. Public like `submit`; the price comes from the product, never from the browser.
export const order = mutation({
  args: {
    slug: v.string(),
    size: v.optional(v.string()),
    quantity: v.number(),
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    address: v.string()
  },
  handler: async (ctx, args) => {
    await checkRateLimit(ctx)

    const name = clean(args.name, 'name')
    const email = clean(args.email, 'email')
    const phone = clean(args.phone, 'phone')
    const address = clean(args.address, 'address')
    if (!name || !address) throw new Error('Name and delivery address are required.')
    checkEmail(email)
    checkPhone(phone)
    if (!Number.isInteger(args.quantity) || args.quantity < 1 || args.quantity > 50) {
      throw new Error('Please choose a quantity from 1 to 50.')
    }

    const doc = await ctx.db
      .query('products')
      .withIndex('by_slug', (q) => q.eq('slug', args.slug))
      .first()
    const product = doc ? toPublicProduct(doc) : null
    if (!product || !product.isPublished || !product.inShop) throw new Error('This product is not available.')

    // Products without pack sizes have no price yet: the team quotes it on the call.
    let lines = [`${product.name} x ${args.quantity}`, 'Price: to be confirmed']
    if (product.variants.length) {
      const variant = product.variants.find((item) => item.size === args.size)
      if (!variant?.inStock) throw new Error('This size is out of stock.')
      lines = [`${product.name} - ${variant.size} x ${args.quantity}`, `Total: LKR ${variant.price * args.quantity}`]
    }

    await ctx.db.insert('enquiries', {
      name,
      email,
      phone,
      type: 'Order',
      message: [...lines, 'Payment: Cash on delivery', `Deliver to: ${address}`].join('\n'),
      status: 'new'
    })
    return null
  }
})

const statusValidator = v.union(v.literal('new'), v.literal('contacted'), v.literal('closed'))

// ---------- Admin dashboard ----------

// Newest enquiries first, optionally only one status.
export const adminList = query({
  args: { token: v.string(), status: v.optional(statusValidator) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    const status = args.status
    if (status) {
      return await ctx.db
        .query('enquiries')
        .withIndex('by_status', (q) => q.eq('status', status))
        .order('desc')
        .take(200)
    }
    return await ctx.db.query('enquiries').order('desc').take(200)
  }
})

export const setStatus = mutation({
  args: { token: v.string(), id: v.id('enquiries'), status: statusValidator },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    await ctx.db.patch('enquiries', args.id, { status: args.status })
    return null
  }
})

export const remove = mutation({
  args: { token: v.string(), id: v.id('enquiries') },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    await ctx.db.delete('enquiries', args.id)
    return null
  }
})
