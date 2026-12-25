import { mutation, query, type MutationCtx } from './_generated/server'
import { requireAdmin } from './lib/auth'
import { toPublicProduct } from './lib/products'
import { defaultDelivery, describeRule, quoteOrder, salePrice } from './lib/pricing'
import { v } from 'convex/values'

import { enquiryTypes } from './lib/enquiryTypes'

const RATE_WINDOW_MS = 60 * 60 * 1000
const MAX_PER_WINDOW = 60
const MAX_ITEMS = 30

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

// A cash-on-delivery order from the shop cart. It is saved as an enquiry of type "Order" for the
// team to call back. Public like `submit`; prices and delivery come from the database, never from the browser.
export const order = mutation({
  args: {
    items: v.array(v.object({ slug: v.string(), size: v.optional(v.string()), quantity: v.number() })),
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
    if (!args.items.length || args.items.length > MAX_ITEMS) throw new Error(`Please order 1 to ${MAX_ITEMS} items at a time.`)

    const lines = []
    for (const item of args.items) {
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 50) {
        throw new Error('Please choose a quantity from 1 to 50.')
      }
      const doc = await ctx.db
        .query('products')
        .withIndex('by_slug', (q) => q.eq('slug', item.slug))
        .first()
      const product = doc ? toPublicProduct(doc) : null
      if (!product || !product.isPublished || !product.inShop) throw new Error('This product is not available.')

      // Products without pack sizes have no price yet: the team quotes it on the call.
      const base = { slug: product.slug, name: product.name, category: product.category, quantity: item.quantity }
      if (!product.variants.length) {
        lines.push(base)
        continue
      }
      const variant = product.variants.find((option) => option.size === item.size)
      if (!variant?.inStock) throw new Error(`${product.name} (${item.size}) is out of stock.`)
      const unitPrice = salePrice(variant.price, product)
      lines.push({ ...base, size: variant.size, unitPrice, lineTotal: unitPrice * item.quantity })
    }

    const settings = await ctx.db
      .query('shopSettings')
      .withIndex('by_key', (q) => q.eq('key', 'shop'))
      .unique()
    const quote = quoteOrder(lines, settings?.delivery ?? defaultDelivery)
    const unpriced = lines.some((line) => !('lineTotal' in line))

    const message = [
      ...lines.map((line) => {
        const size = 'size' in line ? ` - ${line.size}` : ''
        const price = 'lineTotal' in line ? `LKR ${line.lineTotal}` : 'price to be confirmed'
        return `${line.name}${size} x ${line.quantity}: ${price}`
      }),
      `Subtotal: LKR ${quote.subtotal}${unpriced ? ' + items to be confirmed' : ''}`,
      `Delivery: ${quote.freeBy ? `FREE (${describeRule(quote.freeBy)})` : quote.fee === undefined ? 'to be confirmed' : `LKR ${quote.fee}`}`,
      `Total: LKR ${quote.total}${unpriced || quote.fee === undefined ? ' + amounts to be confirmed' : ''}`,
      'Payment: Cash on delivery',
      `Deliver to: ${address}`
    ].join('\n')

    await ctx.db.insert('enquiries', {
      name,
      email,
      phone,
      type: 'Order',
      message,
      order: {
        items: lines.map(({ category: _category, ...line }) => line),
        subtotal: quote.subtotal,
        deliveryFee: quote.fee,
        total: quote.total
      },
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
