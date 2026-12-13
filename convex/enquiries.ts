import { mutation, query } from './_generated/server'
import { requireAdmin } from './lib/auth'
import { v } from 'convex/values'

const limits = { name: 120, email: 200, phone: 40, type: 60, message: 5000 }

function clean(value: string, field: keyof typeof limits) {
  const trimmed = value.trim()
  if (trimmed.length > limits[field]) {
    throw new Error(`${field} is too long (max ${limits[field]} characters).`)
  }
  return trimmed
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
    const name = clean(args.name, 'name')
    const email = clean(args.email, 'email')
    const phone = args.phone ? clean(args.phone, 'phone') : ''
    const type = clean(args.type, 'type')
    const message = clean(args.message, 'message')

    if (!name || !message) throw new Error('Name and enquiry are required.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email address.')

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
