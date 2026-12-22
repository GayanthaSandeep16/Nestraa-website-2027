import { ConvexError, v } from 'convex/values'
import { action, internalMutation, mutation, query, env } from './_generated/server'
import { internal } from './_generated/api'
import { SESSION_LENGTH_MS } from './lib/auth'

const MAX_ATTEMPTS = 5
const LOCKOUT_MS = 15 * 60 * 1000

const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
const fromHex = (hex: string) => new Uint8Array(hex.match(/../g)?.map((byte) => parseInt(byte, 16)) ?? [])

async function sha256(text: string) {
  return toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))))
}

function sameText(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

// ADMIN_PASSWORD_HASH is either "pbkdf2:<iterations>:<saltHex>:<hashHex>" (made by
// `node scripts/hash-admin-password.mjs`, recommended) or the older plain SHA-256 hex.
async function passwordMatches(password: string, stored: string) {
  if (stored.startsWith('pbkdf2:')) {
    const [, iterations, salt, hash] = stored.split(':')
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(salt), iterations: Number(iterations) },
      key,
      256
    )
    return sameText(toHex(new Uint8Array(bits)), hash)
  }
  return sameText(await sha256(password), stored.toLowerCase())
}

// Checks the admin password on the server and returns a session token for the dashboard.
export const login = action({
  args: { username: v.string(), password: v.string() },
  handler: async (ctx, args): Promise<string> => {
    const expected = env.ADMIN_PASSWORD_HASH
    const expectedUser = env.ADMIN_USERNAME
    if (!expected || !expectedUser) {
      throw new ConvexError('Admin login is not set up on the server yet.')
    }

    // Counted before the password is checked, in one transaction, so parallel guesses cannot skip the limit.
    await ctx.runMutation(internal.adminAuth.startAttempt, {})

    // Both are always checked, so the error and timing do not reveal which one was wrong.
    const userOk = args.username.length <= 200 && sameText(args.username.trim().toLowerCase(), expectedUser.trim().toLowerCase())
    const passOk = args.password.length <= 200 && (await passwordMatches(args.password, expected))
    if (!userOk || !passOk) {
      console.warn('Failed admin login attempt')
      // Slow down repeated guessing.
      await new Promise((resolve) => setTimeout(resolve, 800))
      throw new ConvexError('Incorrect username or password. Please try again.')
    }

    const token = toHex(crypto.getRandomValues(new Uint8Array(32)))
    await ctx.runMutation(internal.adminAuth.createSession, { token })
    return token
  }
})

// Records a login attempt and locks logins for 15 minutes after 5 attempts without a success.
// ponytail: one lockout for the whole dashboard (there is a single admin), so someone guessing can also
// lock the owner out for 15 minutes. Add per-IP tracking through an HTTP route if that becomes a problem.
export const startAttempt = internalMutation({
  args: {},
  handler: async (ctx) => {
    const recent = await ctx.db
      .query('loginAttempts')
      .withIndex('by_creation_time', (q) => q.gt('_creationTime', Date.now() - LOCKOUT_MS))
      .take(MAX_ATTEMPTS)
    if (recent.length >= MAX_ATTEMPTS) {
      console.warn('Admin login locked after repeated failures')
      throw new ConvexError('Too many attempts. Please wait 15 minutes and try again.')
    }
    await ctx.db.insert('loginAttempts', {})
    return null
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

    // A correct password resets the attempt counter.
    for (const attempt of await ctx.db.query('loginAttempts').take(50)) {
      await ctx.db.delete('loginAttempts', attempt._id)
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
