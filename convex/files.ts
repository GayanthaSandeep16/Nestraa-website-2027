import { ConvexError, v } from 'convex/values'
import { mutation } from './_generated/server'
import { requireAdmin } from './lib/auth'

// Step 1 of an image upload from the dashboard: get a one-time upload URL.
export const generateUploadUrl = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    return await ctx.storage.generateUploadUrl()
  }
})

// Step 2: turn the uploaded file's id into a public URL that pages can show.
export const getUploadedUrl = mutation({
  args: { token: v.string(), storageId: v.id('_storage') },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    const url = await ctx.storage.getUrl(args.storageId)
    if (!url) throw new ConvexError('The uploaded file could not be found.')
    return url
  }
})
