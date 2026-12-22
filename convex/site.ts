import { ConvexError, v } from 'convex/values'
import { mutation, query, type MutationCtx } from './_generated/server'
import { requireAdmin } from './lib/auth'
import { cleanUrl } from './lib/url'

export const defaultLiveItems = [
  'Pure Ceylon Spices',
  'Freshly Ground',
  'Limited Stock Today',
  'Bulk Orders Available',
  'Free Shipping Over Rs. 2500'
]

const MAX_LIVE_ITEMS = 20

// Home page settings: the live text bar and the startup promotion popup.
export const getHome = query({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.db
      .query('siteSettings')
      .withIndex('by_key', (q) => q.eq('key', 'home'))
      .unique()
    return {
      liveItems: settings?.liveItems ?? defaultLiveItems,
      promo: settings?.promo ?? { enabled: false }
    }
  }
})

async function getOrCreateHome(ctx: MutationCtx) {
  const existing = await ctx.db
    .query('siteSettings')
    .withIndex('by_key', (q) => q.eq('key', 'home'))
    .unique()
  if (existing) return existing
  const id = await ctx.db.insert('siteSettings', {
    key: 'home',
    liveItems: defaultLiveItems,
    promo: { enabled: false }
  })
  const created = await ctx.db.get('siteSettings', id)
  if (!created) throw new ConvexError('Could not create home settings.')
  return created
}

export const updateLiveItems = mutation({
  args: { token: v.string(), liveItems: v.array(v.string()) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    const liveItems = args.liveItems.map((item) => item.trim()).filter(Boolean)
    if (liveItems.length > MAX_LIVE_ITEMS) throw new ConvexError(`Use at most ${MAX_LIVE_ITEMS} live bar items.`)
    const home = await getOrCreateHome(ctx)
    await ctx.db.patch('siteSettings', home._id, { liveItems })
    return null
  }
})

export const updatePromo = mutation({
  args: {
    token: v.string(),
    promo: v.object({
      enabled: v.boolean(),
      imageUrl: v.optional(v.string()),
      title: v.optional(v.string()),
      linkUrl: v.optional(v.string())
    })
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    if (args.promo.enabled && !args.promo.imageUrl) {
      throw new ConvexError('Upload a promotion image before turning the popup on.')
    }
    const imageUrl = cleanUrl(args.promo.imageUrl ?? '', 'The promotion image')
    const linkUrl = cleanUrl(args.promo.linkUrl ?? '', 'The promotion link')
    const home = await getOrCreateHome(ctx)
    await ctx.db.patch('siteSettings', home._id, {
      promo: {
        enabled: args.promo.enabled,
        imageUrl: imageUrl || undefined,
        title: args.promo.title?.trim() || undefined,
        linkUrl: linkUrl || undefined
      }
    })
    return null
  }
})
