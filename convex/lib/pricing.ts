// Discount maths shared by the website and the order mutation, so both always charge the same.
type Discount = { discountActive?: boolean; discountPercent?: number; discountLabel?: string }

// The entered percent. Without one, a label that is only a percentage ("15%", "10% OFF") counts;
// other wording ("100% natural") never changes a price.
export function discountPercentOf(product: Discount) {
  if (!product.discountActive) return 0
  if (product.discountPercent) return product.discountPercent
  const percent = Number(/^\s*(\d{1,2})\s*%(\s*off)?\s*$/i.exec(product.discountLabel ?? '')?.[1] ?? 0)
  return percent <= 90 ? percent : 0
}

// Rounded to whole rupees.
export const salePrice = (price: number, product: Discount) => Math.round((price * (100 - discountPercentOf(product))) / 100)

// Badge text: the custom label, else "10% OFF". Undefined when there is no offer.
export function offerLabel(product: Discount) {
  if (!product.discountActive) return undefined
  return product.discountLabel || (product.discountPercent ? `${product.discountPercent}% OFF` : 'Discount')
}

// ---------- Delivery ----------

export type FreeRule = { packs: number; size: string; category: 'All' | 'Spices' | 'Food' | 'Herbal' }

// `fee` is undefined until the team sets one in Admin → Shop: it is then confirmed on the call.
export type Delivery = { fee?: number; rules: FreeRule[] }

export const defaultDelivery: Delivery = {
  rules: [
    { packs: 3, size: '100g', category: 'Spices' },
    { packs: 5, size: '50g', category: 'Spices' }
  ]
}

export type OrderLine = { size?: string; category: string; quantity: number; lineTotal?: number }

const sizeKey = (size = '') => size.replace(/\s+/g, '').toLowerCase()

// "spice ", "herbal " or "food " before the word "packs"; nothing for any product.
export const packKind = (rule: FreeRule) => (rule.category === 'All' ? '' : `${rule.category === 'Spices' ? 'spice' : rule.category.toLowerCase()} `)

export const describeRule = (rule: FreeRule) =>
  `${rule.packs} × ${rule.size} ${packKind(rule)}packs`

// Totals for a cart or order. Delivery is free when any one rule is met; packs of different
// products add up, but only within the same pack size.
export function quoteOrder(lines: OrderLine[], delivery: Delivery) {
  const subtotal = lines.reduce((sum, line) => sum + (line.lineTotal ?? 0), 0)
  const progress = delivery.rules.map((rule) => {
    const count = lines
      .filter((line) => sizeKey(line.size) === sizeKey(rule.size) && (rule.category === 'All' || line.category === rule.category))
      .reduce((sum, line) => sum + line.quantity, 0)
    return { rule, count, remaining: Math.max(0, rule.packs - count) }
  })
  const freeBy = progress.find((item) => item.remaining === 0)?.rule
  const fee = freeBy ? 0 : delivery.fee
  return { subtotal, freeBy, fee, total: subtotal + (fee ?? 0), progress }
}
