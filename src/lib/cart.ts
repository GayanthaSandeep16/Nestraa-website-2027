import { useSyncExternalStore } from 'react'

// The shop cart, kept in localStorage. It holds only what was picked; prices are always
// worked out from the live product data (and again by the server when ordering).
export type CartItem = { slug: string; size: string; quantity: number }

const KEY = 'nestraa-cart'
export const MAX_QUANTITY = 50

function load(): CartItem[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter((item) => item?.slug && item?.size && item?.quantity > 0) : []
  } catch {
    return []
  }
}

let items = load()
const listeners = new Set<() => void>()

function update(next: CartItem[]) {
  items = next
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {
    // Private browsing or full storage: the cart still works until the page is closed.
  }
  listeners.forEach((listener) => listener())
}

window.addEventListener('storage', (event) => {
  if (event.key !== KEY) return
  items = load()
  listeners.forEach((listener) => listener())
})

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

const same = (a: CartItem, slug: string, size: string) => a.slug === slug && a.size === size
const clamp = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(1, quantity))

export const useCart = () => useSyncExternalStore(subscribe, () => items)

export function addToCart(slug: string, size: string, quantity: number) {
  const found = items.find((item) => same(item, slug, size))
  update(
    found
      ? items.map((item) => (item === found ? { ...item, quantity: clamp(item.quantity + quantity) } : item))
      : [...items, { slug, size, quantity: clamp(quantity) }]
  )
}

export const setQuantity = (slug: string, size: string, quantity: number) =>
  update(items.map((item) => (same(item, slug, size) ? { ...item, quantity: clamp(quantity) } : item)))

export const removeFromCart = (slug: string, size: string) => update(items.filter((item) => !same(item, slug, size)))

export const clearCart = () => update([])
