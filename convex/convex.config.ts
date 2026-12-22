import { defineApp } from 'convex/server'
import { v } from 'convex/values'

const app = defineApp({
  env: {
    // SHA-256 (hex) of the admin dashboard password. Set with:
    //   npx convex env set ADMIN_PASSWORD_HASH <hash>
    ADMIN_PASSWORD_HASH: v.optional(v.string()),
    ADMIN_USERNAME: v.optional(v.string())
  }
})

export default app
