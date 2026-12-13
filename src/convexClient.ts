import { ConvexReactClient } from 'convex/react'

// The deployment URL comes from .env.local (VITE_CONVEX_URL), which `npx convex dev`
// keeps up to date. Set VITE_CONVEX_URL to the production URL when building for the live site.
export const convexClient = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL as string)
