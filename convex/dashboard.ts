import { v } from 'convex/values'
import { query } from './_generated/server'
import { requireAdmin } from './lib/auth'
import { defaultLiveItems } from './site'

const COUNT_LIMIT = 500

// Numbers and recent activity for the dashboard Overview page.
export const overview = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)

    const products = await ctx.db.query('products').take(COUNT_LIMIT)
    const published = products.filter((product) => product.isPublished !== false).length

    const newEnquiries = await ctx.db
      .query('enquiries')
      .withIndex('by_status', (q) => q.eq('status', 'new'))
      .take(COUNT_LIMIT)
    const allEnquiries = await ctx.db.query('enquiries').take(COUNT_LIMIT)
    const recentEnquiries = await ctx.db.query('enquiries').order('desc').take(5)

    const settings = await ctx.db
      .query('siteSettings')
      .withIndex('by_key', (q) => q.eq('key', 'home'))
      .unique()

    return {
      products: { total: products.length, published, hidden: products.length - published },
      enquiries: {
        total: allEnquiries.length,
        new: newEnquiries.length,
        // True when the real number is higher than what was counted.
        capped: allEnquiries.length === COUNT_LIMIT
      },
      recentEnquiries,
      liveItemCount: (settings?.liveItems ?? defaultLiveItems).length,
      promo: settings?.promo ?? { enabled: false }
    }
  }
})
