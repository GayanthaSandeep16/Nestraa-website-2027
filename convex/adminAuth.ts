import { ConvexError, v } from 'convex/values'
import { action, internalMutation, mutation, query, env } from './_generated/server'
import { internal } from './_generated/api'
import { SESSION_LENGTH_MS } from './lib/auth'

async function sha256(text: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}

// Checks the admin password on the server and returns a session token for the dashboard.
export const login = action({
  args: { password: v.string() },
  handler: async (ctx, args): Promise<string> => {
    const expected = env.ADMIN_PASSWORD_HASH
    if (!expected) {
      throw new ConvexError('Admin password is not set up on the server yet.')
    }

    if ((await sha256(args.password)) !== expected) {
      // Slow down repeated guessing.
      await new Promise((resolve) => setTimeout(resolve, 800))
      throw new ConvexError('Incorrect password. Please try again.')
    }

    const bytes = crypto.getRandomValues(new Uint8Array(32))
    const token = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
    await ctx.runMutation(internal.adminAuth.createSession, { token })
    return token
  }
})

export const createSession = internalMutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    // Tidy up a few expired sessions on each login.
    const expired = await ctx.db
      .query('adminSessions')
      .withIndex('by_expiresAt', (q) => q.lt('expiresAt', Date.now()))
      .take(20)
    for (const session of expired) {
      await ctx.db.delete('adminSessions', session._id)
    }

    await ctx.db.insert('adminSessions', { token: args.token, expiresAt: Date.now() + SESSION_LENGTH_MS })
    return null
  }
})

// Lets the dashboard check whether a saved token is still valid.
export const check = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query('adminSessions')
      .withIndex('by_token', (q) => q.eq('token', args.token))
      .unique()
    return session !== null && session.expiresAt > Date.now()
  }
})

export const logout = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query('adminSessions')
      .withIndex('by_token', (q) => q.eq('token', args.token))
      .unique()
    if (session) await ctx.db.delete('adminSessions', session._id)
    return null
  }
})
