import assert from 'node:assert/strict'
import { quoteOrder, defaultDelivery, salePrice, offerLabel } from '../convex/lib/pricing.ts'
const l = (size: string, quantity: number, category = 'Spices') => ({ size, quantity, category, lineTotal: 100 * quantity })
const d = { ...defaultDelivery, fee: 350 }
assert.equal(quoteOrder([l('100g', 3)], d).fee, 0)
assert.equal(quoteOrder([l('100g', 1), l('100 G', 2)], d).fee, 0)   // mixed products add up
assert.equal(quoteOrder([l('100g', 2), l('50g', 4)], d).fee, 350)   // sizes do not mix
assert.equal(quoteOrder([l('50g', 5)], d).total, 500)
assert.equal(quoteOrder([l('100g', 3, 'Herbal')], d).fee, 350)
assert.equal(quoteOrder([l('100g', 1)], defaultDelivery).fee, undefined)
// Each pack size can have its own discount.
const sizes = [{ price: 140, discountPercent: 10 }, { price: 270, discountPercent: 15 }, { price: 500, discountPercent: 0 }, { price: 900 }]
const chilli = { discountActive: true, discountLabel: '15%', variants: sizes }
assert.deepEqual(sizes.map((size) => salePrice(size, chilli)), [126, 230, 500, 765])
assert.equal(salePrice(sizes[0], { ...chilli, discountActive: false }), 140)
assert.equal(offerLabel(chilli), 'Up to 15% OFF')
assert.equal(offerLabel({ discountActive: true, discountLabel: '15%' }), '15%')
console.log('delivery ok')
