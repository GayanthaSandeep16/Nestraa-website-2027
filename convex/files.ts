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

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

// Step 2: turn the uploaded file's id into a public URL that pages can show.
// Anything that is not a small image is deleted and null is returned, so the upload link cannot be used to host other files.
export const getUploadedUrl = mutation({
  args: { token: v.string(), storageId: v.id('_storage') },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token)
    const file = await ctx.db.system.get('_storage', args.storageId)
    if (!file) throw new ConvexError('The uploaded file could not be found.')
    if (!file.contentType || !ALLOWED_TYPES.includes(file.contentType) || file.size > MAX_UPLOAD_BYTES) {
      // Returns null instead of throwing: a thrown error would roll the delete back.
      await ctx.storage.delete(args.storageId)
      return null
    }
    const url = await ctx.storage.getUrl(args.storageId)
    if (!url) throw new ConvexError('The uploaded file could not be found.')
    return url
  }
})
