import { createContext, useContext } from 'react'
import { ConvexError } from 'convex/values'

export interface AdminSession {
  token: string
  logout: () => void
}

export const AdminSessionContext = createContext<AdminSession | null>(null)

export function useAdminSession() {
  const session = useContext(AdminSessionContext)
  if (!session) throw new Error('useAdminSession must be used inside the admin dashboard')
  return session
}

// The session token is kept per browser tab, so closing the tab logs out.
export const TOKEN_KEY = 'nestraa-admin-token'

export function readToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function writeToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token)
    else sessionStorage.removeItem(TOKEN_KEY)
  } catch {
    // Storage can be blocked in private mode; the admin then stays logged in for this page view only.
  }
}

export function isUnauthorized(error: unknown) {
  return error instanceof ConvexError
    ? error.data === 'Unauthorized'
    : error instanceof Error && error.message.includes('Unauthorized')
}

// Readable message for errors thrown by Convex functions.
export function errorMessage(error: unknown) {
  if (error instanceof ConvexError && typeof error.data === 'string') return error.data
  if (error instanceof Error) return error.message.replace(/^.*Uncaught (ConvexError: )?/, '')
  return 'Something went wrong. Please try again.'
}
