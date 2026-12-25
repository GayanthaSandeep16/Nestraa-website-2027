import type { ProductCategory } from './products'

export type HomeProduct = {
  name: string
  /** Product page slug (/products/<slug>); without one the card opens the product list. */
  slug?: string
  price?: string
  wasPrice?: string
  tag: string
  img: string
}

export type HomeCategory = {
  title: string
  desc: string
  icon: 'leaf' | 'spice' | 'bowl'
  /** Product category this card filters to on the Our Products page. */
  category: ProductCategory
}

export const contactInfo = {
  phone: '+94 770 802 174',
  email: 'info.nestraa@gmail.com',
  office: '11/A Manthenna, Kirawanagama',
  address: 'Manthenna, Kirawanagama, Haldummulla, Sri Lanka'
}

export const socialLinks = [
  'https://www.facebook.com/share/1DBcWYxNts/',
  'https://www.instagram.com/nestraa.lk',
  'https://www.tiktok.com/@nestraa_25'
]

// Self-hosted, compressed copies of the Pixabay hero clip (no audio, 24 fps).
// Desktop ~1.5 MB, mobile ~0.4 MB, instead of the 11–50 MB originals.
// The poster is the first frame, shown instantly while the video loads.
export const heroVideo = {
  desktop: '/assets/videos/hero-720.mp4',
  mobile: '/assets/videos/hero-360.mp4',
  poster: '/assets/videos/hero-poster.webp'
}

// The file name has spaces, so it is URL-encoded here.
export const heroLogo = '/assets/Logo/Haldummulla%20spices%20logo.png'

export const heroHighlights = [
  'Sourced from Haldummulla, Uva Province',
  'Premium quality for restaurant and home use',
  'Fast delivery and bulk order support'
]

// Shown in the live bar until the admin dashboard settings have loaded.
export const liveItems = [
  'Pure Ceylon Spices',
  'Freshly Ground',
  'Limited Stock Today',
  'Bulk Orders Available',
  'Free Shipping Over Rs. 2500'
]

export const homeCategories: HomeCategory[] = [
  { title: 'Herbal Products', desc: 'Traditional herbal goodness from Sri Lanka.', icon: 'leaf', category: 'Herbal' },
  { title: 'Spices', desc: 'Premium Ceylon spices with strong aroma.', icon: 'spice', category: 'Spices' },
  { title: 'Food Products', desc: 'Coming soon with authentic local taste.', icon: 'bowl', category: 'Food' }
]

export const cookingVideos = [
  { id: 'chilli-recipe', title: 'Chilli Powder Recipes' },
  { id: 'curry-recipe', title: 'Curry Powder Ideas' },
  { id: 'spice-storage', title: 'Spice Storage Tips' }
]

// New-enquiry alerts (no customer details, only a link to /admin) are emailed to contactInfo.email by
// FormSubmit (https://formsubmit.co). The first alert sends an activation email; click "Activate Form" once.
// After activating, replace the address below with the random alias FormSubmit gives you, so the
// address is not public.
export const enquiryEndpoint = `https://formsubmit.co/ajax/${contactInfo.email}`

// Shared with the server, which rejects any other type.
export { enquiryTypes } from '../../convex/lib/enquiryTypes'
