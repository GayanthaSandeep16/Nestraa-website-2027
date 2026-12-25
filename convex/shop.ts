import { ConvexError, v } from 'convex/values'
import { mutation, query } from './_generated/server'
import { requireAdmin } from './lib/auth'
import { cleanVariants, shopPricingInput } from './lib/products'
import { defaultDelivery } from './lib/pricing'
import { deliveryValidator } from './lib/validators'

export const defaultShopSettings = {
  title: 'Shop Fresh from Haldummulla',
  subtitle: 'Choose your spices, herbs and food products, pick the pack size you need and order in a few taps.'
}

const settingsInput = v.object({ title: v.string(), subtitle: v.string() })

// Shop page header text.
export const getSettings = query({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.db
      .query('shopSettings')
      .withIndex('by_key', (q) => q.eq('key', 'shop'))
      .unique()
    if (!settings) return defaultShopSettings
    return { title: settings.title, subtitle: settings.subtitle }
  }
})

// Delivery charge and free-delivery offers, shown in the shop and cart.
export const getDelivery = query({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.db
      .query('shopSettings')
      .withIndex('by_key', (q) => q.eq('key', 'shop'))
      .unique()
    return settings?.delivery ?? defaultDelivery
  }
})

// ---------- Admin dashboard ----------

export const updateDelivery = mutation({
  args: { token: v.string(), delivery: deliveryValidator },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    const { fee } = args.delivery
    if (fee !== undefined && !(Number.isInteger(fee) && fee >= 0 && fee <= 100000)) {
      throw new ConvexError('Please enter the delivery charge in whole rupees, e.g. 350.')
    }
    const rules = args.delivery.rules.map((rule) => ({ ...rule, size: rule.size.trim() }))
    if (rules.length > 10) throw new ConvexError('Use at most 10 free delivery offers.')
    for (const rule of rules) {
      if (!rule.size) throw new ConvexError('Please enter the pack size for each offer, e.g. 100g.')
      if (!Number.isInteger(rule.packs) || rule.packs < 1) throw new ConvexError(`Please enter how many ${rule.size} packs get free delivery.`)
    }
    const delivery = { fee, rules }

    const existing = await ctx.db
      .query('shopSettings')
      .withIndex('by_key', (q) => q.eq('key', 'shop'))
      .unique()
    if (existing) await ctx.db.patch('shopSettings', existing._id, { delivery })
    else await ctx.db.insert('shopSettings', { key: 'shop', ...defaultShopSettings, delivery })
    return null
  }
})

export const updateSettings = mutation({
  args: { token: v.string(), settings: settingsInput },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    const settings = {
      title: args.settings.title.trim() || defaultShopSettings.title,
      subtitle: args.settings.subtitle.trim()
    }

    const existing = await ctx.db
      .query('shopSettings')
      .withIndex('by_key', (q) => q.eq('key', 'shop'))
      .unique()
    if (existing) await ctx.db.patch('shopSettings', existing._id, settings)
    else await ctx.db.insert('shopSettings', { key: 'shop', ...settings })
    return null
  }
})

// Saves a product's pack sizes, prices, stock, offer label and shop visibility.
// The first size sets the price shown on product cards across the site.
export const savePricing = mutation({
  args: { token: v.string(), id: v.id('products'), pricing: shopPricingInput },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    const existing = await ctx.db.get('products', args.id)
    if (!existing) throw new ConvexError('This product no longer exists.')

    const variants = cleanVariants(args.pricing.variants)
    const percent = args.pricing.discountPercent
    if (percent !== undefined && !(Number.isInteger(percent) && percent >= 1 && percent <= 90)) {
      throw new ConvexError('Please enter a discount from 1 to 90 percent.')
    }
    await ctx.db.patch('products', args.id, {
      ...args.pricing,
      variants,
      discountLabel: args.pricing.discountLabel?.trim() || undefined,
      discountPercent: percent,
      price: variants[0]?.price,
      sizes: variants.map((variant) => variant.size)
    })
    return null
  }
})

export const setInShop = mutation({
  args: { token: v.string(), id: v.id('products'), inShop: v.boolean() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    await ctx.db.patch('products', args.id, { inShop: args.inShop })
    return null
  }
})
