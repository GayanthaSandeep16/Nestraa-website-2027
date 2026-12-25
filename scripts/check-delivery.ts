import assert from 'node:assert/strict'
import { quoteOrder, defaultDelivery } from '../convex/lib/pricing.ts'
const l = (size: string, quantity: number, category = 'Spices') => ({ size, quantity, category, lineTotal: 100 * quantity })
const d = { ...defaultDelivery, fee: 350 }
assert.equal(quoteOrder([l('100g', 3)], d).fee, 0)
assert.equal(quoteOrder([l('100g', 1), l('100 G', 2)], d).fee, 0)   // mixed products add up
assert.equal(quoteOrder([l('100g', 2), l('50g', 4)], d).fee, 350)   // sizes do not mix
assert.equal(quoteOrder([l('50g', 5)], d).total, 500)
assert.equal(quoteOrder([l('100g', 3, 'Herbal')], d).fee, 350)
assert.equal(quoteOrder([l('100g', 1)], defaultDelivery).fee, undefined)
console.log('delivery ok')
