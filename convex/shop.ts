import { ConvexError, v } from 'convex/values'
import { mutation, query } from './_generated/server'
import { requireAdmin } from './lib/auth'
import { cleanVariants, shopPricingInput } from './lib/products'

export const defaultShopSettings = {
  title: 'Shop Fresh from Haldummulla',
  subtitle: 'Choose your spices, herbs and food products, pick the pack size you need and order in a few taps.',
  whatsapp: '+94 770 802 174'
}

const settingsInput = v.object({ title: v.string(), subtitle: v.string(), whatsapp: v.string() })

// Shop page header text and the WhatsApp number that receives orders.
export const getSettings = query({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.db
      .query('shopSettings')
      .withIndex('by_key', (q) => q.eq('key', 'shop'))
      .unique()
    if (!settings) return defaultShopSettings
    return { title: settings.title, subtitle: settings.subtitle, whatsapp: settings.whatsapp }
  }
})

// ---------- Admin dashboard ----------

export const updateSettings = mutation({
  args: { token: v.string(), settings: settingsInput },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    const settings = {
      title: args.settings.title.trim() || defaultShopSettings.title,
      subtitle: args.settings.subtitle.trim(),
      whatsapp: args.settings.whatsapp.trim()
    }
    const digits = settings.whatsapp.replace(/\D/g, '')
    if (digits.length < 9 || digits.length > 15) {
      throw new ConvexError('Please enter the WhatsApp number with the country code, e.g. +94 77 123 4567.')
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
    await ctx.db.patch('products', args.id, {
      ...args.pricing,
      variants,
      discountLabel: args.pricing.discountLabel?.trim() || undefined,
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
