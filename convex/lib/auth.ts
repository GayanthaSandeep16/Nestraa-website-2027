import { ConvexError } from 'convex/values'
import type { MutationCtx, QueryCtx } from '../_generated/server'

export const SESSION_LENGTH_MS = 12 * 60 * 60 * 1000

// Every admin query and mutation calls this first. The token comes from adminAuth.login,
// which only hands one out after checking the password on the server.
export async function requireAdmin(ctx: QueryCtx | MutationCtx, token: string) {
  const session = await ctx.db
    .query('adminSessions')
    .withIndex('by_token', (q) => q.eq('token', token))
    .unique()
  if (!session || session.expiresAt < Date.now()) {
    throw new ConvexError('Unauthorized')
  }
  return session
}
