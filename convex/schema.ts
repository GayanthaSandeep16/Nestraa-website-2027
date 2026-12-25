import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'
import { deliveryValidator, orderValidator } from './lib/validators'

export default defineSchema({
  // Everything shown on the Our Products page and each product page (/products/<slug>).
  // Older documents may miss some optional fields; convex/lib/products.ts fills in defaults.
  products: defineTable({
    slug: v.string(),
    name: v.string(),
    category: v.string(),
    image: v.string(),
    heroTitle: v.optional(v.string()),
    shortDescription: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    descriptionTitle: v.optional(v.string()),
    description: v.optional(v.array(v.string())),
    usage: v.optional(v.array(v.string())),
    ingredients: v.optional(v.array(v.string())),
    storage: v.optional(v.array(v.string())),
    nutrition: v.optional(v.array(v.string())),
    proTip: v.optional(v.array(v.string())),
    gallery: v.optional(v.array(v.string())),
    cookingVideos: v.optional(v.array(v.string())),
    recipes: v.optional(v.array(v.string())),
    price: v.optional(v.number()),
    isPremium: v.optional(v.boolean()),
    discountActive: v.optional(v.boolean()),
    discountLabel: v.optional(v.string()),
    // Percent off while discountActive is on, for pack sizes without their own (variants[].discountPercent).
    discountPercent: v.optional(v.number()),
    sizeType: v.optional(v.union(v.literal('solid'), v.literal('liquid'))),
    sizes: v.optional(v.array(v.string())),
    // Pack sizes sold on the Shop page, each with its own price and stock status.
    // `price` and `sizes` above are kept in step with the first size when saving.
    variants: v.optional(v.array(v.object({ size: v.string(), price: v.number(), inStock: v.boolean(), discountPercent: v.optional(v.number()) }))),
    // Shown on the Shop page (default true). Pricing fields are edited in Admin → Shop.
    inShop: v.optional(v.boolean()),
    isPublished: v.optional(v.boolean()),
    sortOrder: v.optional(v.number()),
    // Legacy numeric id from the first seed; no longer used.
    id: v.optional(v.number())
  })
    .index('by_slug', ['slug'])
    .index('by_sortOrder', ['sortOrder']),

  // Home page settings edited in the admin dashboard (a single document with key "home").
  siteSettings: defineTable({
    key: v.literal('home'),
    liveItems: v.array(v.string()),
    promo: v.object({
      enabled: v.boolean(),
      imageUrl: v.optional(v.string()),
      title: v.optional(v.string()),
      linkUrl: v.optional(v.string())
    })
  }).index('by_key', ['key']),

  // Shop page settings edited in the admin dashboard (a single document with key "shop").
  shopSettings: defineTable({
    key: v.literal('shop'),
    title: v.string(),
    subtitle: v.string(),
    // Delivery charge and free-delivery offers; defaults apply until saved.
    delivery: v.optional(deliveryValidator),
    // No longer used; kept so settings saved earlier still pass validation.
    whatsapp: v.optional(v.string())
  }).index('by_key', ['key']),

  // Enquiries from the home page form, and cash-on-delivery orders from the shop.
  enquiries: defineTable({
    name: v.string(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    type: v.string(),
    message: v.string(),
    // The cart behind an "Order" enquiry, priced by the server (ready for online payment later).
    order: v.optional(orderValidator),
    status: v.union(v.literal('new'), v.literal('contacted'), v.literal('closed'))
  }).index('by_status', ['status']),

  // One row per admin login attempt, used to lock logins after repeated failures. Cleared on a successful login.
  loginAttempts: defineTable({}),

  // Logged-in admin sessions. The token is a random secret handed to the browser at login.
  adminSessions: defineTable({
    token: v.string(),
    expiresAt: v.number()
  })
    .index('by_token', ['token'])
    .index('by_expiresAt', ['expiresAt'])
})
