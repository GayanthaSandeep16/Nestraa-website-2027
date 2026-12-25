// Discount maths shared by the website and the order mutation, so both always charge the same.
type SizeDiscount = { discountPercent?: number }
type Discount = { discountActive?: boolean; discountPercent?: number; discountLabel?: string; variants?: SizeDiscount[] }

// A label that is only a percentage ("15%", "10% OFF"); other wording ("100% natural") never changes a price.
const percentLabel = /^\s*(\d{1,2})\s*%(\s*off)?\s*$/i

// The percent off one pack size: its own percent (0 = none), else the one for all sizes, else a percentage label.
export function discountPercentOf(product: Discount, variant?: SizeDiscount) {
  if (!product.discountActive) return 0
  if (variant?.discountPercent !== undefined) return variant.discountPercent
  if (product.discountPercent) return product.discountPercent
  const percent = Number(percentLabel.exec(product.discountLabel ?? '')?.[1] ?? 0)
  return percent <= 90 ? percent : 0
}

// Rounded to whole rupees.
export const salePrice = (variant: SizeDiscount & { price: number }, product: Discount) =>
  Math.round((variant.price * (100 - discountPercentOf(product, variant))) / 100)

// Badge text: the custom label, else "10% OFF", or "Up to 15% OFF" when sizes differ. Undefined when there is no offer.
export function offerLabel(product: Discount) {
  if (!product.discountActive) return undefined
  const label = product.discountLabel
  // A percentage label would be wrong once sizes have their own percent.
  if (!product.variants?.some((variant) => variant.discountPercent !== undefined)) {
    return label || (product.discountPercent ? `${product.discountPercent}% OFF` : 'Discount')
  }
  if (label && !percentLabel.test(label)) return label
  const percents = product.variants.map((variant) => discountPercentOf(product, variant))
  const max = Math.max(...percents)
  if (!max) return undefined
  return `${percents.every((percent) => percent === max) ? '' : 'Up to '}${max}% OFF`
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
