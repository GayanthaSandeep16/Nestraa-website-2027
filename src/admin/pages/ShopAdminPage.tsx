import { useMemo, useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../../../convex/_generated/api'
import { errorMessage, isUnauthorized, useAdminSession } from '../session'
import { VariantsEditor, type VariantRow } from '../editors'
import { Badge, Button, Card, EmptyState, Field, Icon, LoadingBlock, NoticeToast, PageHeader, Toggle, icons, inputClass, useNotice } from '../ui'
import type { AdminProduct } from './ProductsPage'
import { discountPercentOf, offerLabel, salePrice, type Delivery, type FreeRule } from '../../../convex/lib/pricing'

type Filter = 'all' | 'no-price' | 'out-of-stock' | 'hidden'

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'no-price', label: 'Needs prices' },
  { id: 'out-of-stock', label: 'Out of stock' },
  { id: 'hidden', label: 'Hidden from shop' }
]

const formatPrice = (price: number) => `LKR ${price.toLocaleString('en-LK')}`
const hasPrices = (product: AdminProduct) => product.variants.length > 0
const soldOut = (product: AdminProduct) => hasPrices(product) && product.variants.every((variant) => !variant.inStock)

// Admin → Shop: the Shop page header and order number, plus every product's
// pack sizes, prices, stock and offer label.
export default function ShopAdminPage() {
  const { token, logout } = useAdminSession()
  const products = useQuery(api.products.adminList, { token })
  const settings = useQuery(api.shop.getSettings)
  const delivery = useQuery(api.shop.getDelivery)
  const setInShop = useMutation(api.shop.setInShop)
  const { notice, success, error } = useNotice()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [editingId, setEditingId] = useState<string>()
  const [editorDirty, setEditorDirty] = useState(false)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (products ?? []).filter((product) => {
      if (query && !product.name.toLowerCase().includes(query)) return false
      if (filter === 'no-price') return !hasPrices(product)
      if (filter === 'out-of-stock') return soldOut(product)
      if (filter === 'hidden') return !product.inShop
      return true
    })
  }, [products, search, filter])

  if (!products || !settings) return <LoadingBlock />

  const onError = (e: unknown) => {
    if (isUnauthorized(e)) logout()
    else error(errorMessage(e))
  }

  const openEditor = (id: string | undefined) => {
    if (editorDirty && !window.confirm('You have unsaved price changes. Discard them?')) return
    setEditorDirty(false)
    setEditingId(id)
  }

  const stats = [
    { label: 'In the shop', value: products.filter((p) => p.inShop && p.isPublished).length },
    { label: 'With prices', value: products.filter(hasPrices).length },
    { label: 'Need prices', value: products.filter((p) => !hasPrices(p)).length, warn: true },
    { label: 'Sold out', value: products.filter(soldOut).length, warn: true }
  ]

  return (
    <div>
      <PageHeader
        title="Shop"
        description="Set prices, pack sizes and stock for each product, and customise the Shop page."
        actions={
          <Button variant="secondary" onClick={() => window.open('/shop', '_blank', 'noopener')}>
            <Icon path={icons.external} className="h-4 w-4" /> View shop
          </Button>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className={`mt-1 text-2xl font-bold ${stat.warn && stat.value > 0 ? 'text-amber-600' : 'text-slate-900'}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-6">
        <Card title="Products & prices" description="The first size (e.g. 50g) sets the price shown on product cards. Hidden products stay on Our Products but not in the Shop.">
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative lg:w-72">
              <Icon path={icons.search} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" className={`${inputClass} pl-9`} />
            </div>
            <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
              {filters.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    filter === item.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState title="No products here" description={products.length ? 'Try another filter or search.' : 'Add products in the Products section first.'} />
          ) : (
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {filtered.map((product) => {
                const editing = editingId === product._id
                return (
                  <li key={product._id} className={editing ? 'bg-slate-50/70' : ''}>
                    <div className="flex flex-col gap-4 p-4 md:flex-row md:items-center">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <img
                          src={product.image || '/assets/Logo/Nestraa-logo.png'}
                          alt=""
                          className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 bg-slate-100 object-cover"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-semibold text-slate-900">{product.name}</p>
                            <Badge>{product.category}</Badge>
                            {!product.isPublished ? <Badge color="red">Hidden on website</Badge> : null}
                            {offerLabel(product) ? <Badge color="gold">{offerLabel(product)}</Badge> : null}
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {hasPrices(product) ? (
                              product.variants.map((variant) => (
                                <span
                                  key={variant.size}
                                  className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                                    variant.inStock ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-400 line-through'
                                  }`}
                                >
                                  {variant.size} · {formatPrice(salePrice(variant, product))}
                                </span>
                              ))
                            ) : (
                              <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">No prices yet</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 md:justify-end">
                        <label className="flex items-center gap-2 text-sm text-slate-600">
                          <Toggle
                            checked={product.inShop}
                            onChange={(inShop) =>
                              void setInShop({ token, id: product._id, inShop })
                                .then(() => success(inShop ? `${product.name} is in the shop.` : `${product.name} is hidden from the shop.`))
                                .catch(onError)
                            }
                          />
                          In shop
                        </label>
                        <Button variant={editing ? 'ghost' : 'secondary'} size="sm" onClick={() => openEditor(editing ? undefined : product._id)}>
                          <Icon path={editing ? icons.close : icons.edit} className="h-4 w-4" />
                          {editing ? 'Close' : 'Edit prices'}
                        </Button>
                      </div>
                    </div>

                    {editing ? (
                      <PricingEditor
                        product={product}
                        onDirtyChange={setEditorDirty}
                        onSaved={() => {
                          setEditorDirty(false)
                          setEditingId(undefined)
                          success(`Prices for ${product.name} saved. The shop is updated.`)
                        }}
                        onCancel={() => openEditor(undefined)}
                        onError={onError}
                      />
                    ) : null}
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        {delivery ? <DeliveryCard delivery={delivery} onSaved={() => success('Delivery saved. The shop and cart are updated.')} onError={onError} /> : null}

        <ShopSettingsCard settings={settings} onSaved={() => success('Shop page saved.')} onError={onError} />
      </div>

      <NoticeToast notice={notice} />
    </div>
  )
}

function PricingEditor({ product, onDirtyChange, onSaved, onCancel, onError }: {
  product: AdminProduct
  onDirtyChange: (dirty: boolean) => void
  onSaved: () => void
  onCancel: () => void
  onError: (e: unknown) => void
}) {
  const { token } = useAdminSession()
  const savePricing = useMutation(api.shop.savePricing)
  const [sizeType, setSizeType] = useState(product.sizeType)
  const [rows, setRows] = useState<VariantRow[]>(() => product.variants.map((variant) => ({ ...variant, price: String(variant.price), discountPercent: String(variant.discountPercent ?? '') })))
  const [discountActive, setDiscountActive] = useState(product.discountActive)
  const [discountLabel, setDiscountLabel] = useState(product.discountLabel ?? '')
  const [discountPercent, setDiscountPercent] = useState(String(product.discountPercent ?? (discountPercentOf(product) || '')))
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState('')

  const change = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value)
    setProblem('')
    onDirtyChange(true)
  }

  const save = async () => {
    const filled = rows.filter((row) => row.size.trim())
    const missing = filled.find((row) => !row.price.trim() || Number.isNaN(Number(row.price)))
    if (missing) return setProblem(`Please enter a price for ${missing.size.trim()}, e.g. 450.`)

    setSaving(true)
    try {
      await savePricing({
        token,
        id: product._id,
        pricing: {
          sizeType,
          variants: filled.map((row) => ({
            size: row.size.trim(),
            price: Number(row.price),
            inStock: row.inStock,
            discountPercent: row.discountPercent ? Number(row.discountPercent) : undefined
          })),
          discountActive,
          discountLabel: discountLabel.trim() || undefined,
          discountPercent: discountPercent.trim() ? Number(discountPercent) : undefined,
          inShop: product.inShop
        }
      })
      onSaved()
    } catch (e) {
      onError(e)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="border-t border-slate-200 px-4 pb-5 pt-4">
      <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
        <div>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">Pack sizes & prices</p>
              <p className="text-xs text-slate-500">Smallest size first. Switch a size off when it is out of stock.</p>
            </div>
            <select
              value={sizeType}
              onChange={(e) => change(setSizeType)(e.target.value as 'solid' | 'liquid')}
              aria-label="Pack type"
              className={`${inputClass} w-auto py-1.5`}
            >
              <option value="solid">Solid (g / kg)</option>
              <option value="liquid">Liquid (ml / L)</option>
            </select>
          </div>
          <VariantsEditor rows={rows} onChange={change(setRows)} sizeType={sizeType} showDiscount={discountActive} />
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <Toggle checked={discountActive} onChange={change(setDiscountActive)} label="Discount" description="Lowers pack prices and shows the old price struck through. Set “% off” beside each size." />
          {discountActive ? (
            <>
              <Field label="Percent off for sizes left empty">
                <input type="number" min={1} max={90} value={discountPercent} onChange={(e) => change(setDiscountPercent)(e.target.value)} placeholder="e.g. 10" className={inputClass} />
              </Field>
              <Field label="Label (optional)">
                <input value={discountLabel} onChange={(e) => change(setDiscountLabel)(e.target.value)} placeholder="Shows the percent if empty" className={inputClass} />
              </Field>
            </>
          ) : null}
        </div>
      </div>

      {problem ? (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {problem}
        </p>
      ) : null}
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={() => void save()} disabled={saving}>
          {saving ? 'Saving...' : 'Save prices'}
        </Button>
      </div>
    </div>
  )
}

function DeliveryCard({ delivery, onSaved, onError }: {
  delivery: Delivery
  onSaved: () => void
  onError: (e: unknown) => void
}) {
  const { token } = useAdminSession()
  const updateDelivery = useMutation(api.shop.updateDelivery)
  const toForm = (value: Delivery) => ({
    fee: String(value.fee ?? ''),
    // Fixed key order: the database returns keys sorted, and `changed` compares the text.
    rules: value.rules.map(({ packs, size, category }) => ({ packs: String(packs), size, category }))
  })
  const [form, setForm] = useState(() => toForm(delivery))
  const [saving, setSaving] = useState(false)
  const changed = JSON.stringify(form) !== JSON.stringify(toForm(delivery))
  const setRule = (index: number, patch: Partial<(typeof form.rules)[number]>) =>
    setForm({ ...form, rules: form.rules.map((rule, i) => (i === index ? { ...rule, ...patch } : rule)) })

  const save = async () => {
    setSaving(true)
    try {
      await updateDelivery({
        token,
        delivery: {
          fee: form.fee.trim() ? Number(form.fee) : undefined,
          rules: form.rules.map((rule) => ({ ...rule, packs: Number(rule.packs) }))
        }
      })
      onSaved()
    } catch (e) {
      onError(e)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card
      title="Delivery"
      description="The delivery charge and the offers that make delivery free. Packs of different products add up when they are the same size."
      actions={
        <Button onClick={() => void save()} disabled={saving || !changed}>
          {saving ? 'Saving...' : 'Save delivery'}
        </Button>
      }
    >
      <Field label="Delivery charge (LKR)" className="max-w-xs">
        <input type="number" min={0} value={form.fee} onChange={(e) => setForm({ ...form, fee: e.target.value })} placeholder="Empty = confirmed on the call" className={inputClass} />
      </Field>

      <p className="mt-5 text-sm font-semibold text-slate-900">Free delivery offers</p>
      <div className="mt-2 space-y-2">
        {form.rules.map((rule, index) => (
          <div key={index} className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
            Buy
            <input type="number" min={1} value={rule.packs} onChange={(e) => setRule(index, { packs: e.target.value })} aria-label="Number of packs" className={`${inputClass} w-20`} />
            packs of
            <input value={rule.size} onChange={(e) => setRule(index, { size: e.target.value })} aria-label="Pack size" placeholder="100g" className={`${inputClass} w-24`} />
            from
            <select value={rule.category} onChange={(e) => setRule(index, { category: e.target.value as FreeRule['category'] })} aria-label="Category" className={`${inputClass} w-auto`}>
              <option value="All">any product</option>
              <option value="Spices">Spices</option>
              <option value="Food">Food</option>
              <option value="Herbal">Herbal</option>
            </select>
            <Button variant="ghost" size="sm" onClick={() => setForm({ ...form, rules: form.rules.filter((_, i) => i !== index) })}>
              Remove offer
            </Button>
          </div>
        ))}
        <Button variant="secondary" size="sm" onClick={() => setForm({ ...form, rules: [...form.rules, { packs: '', size: '', category: 'All' }] })}>
          Add offer
        </Button>
      </div>
    </Card>
  )
}

function ShopSettingsCard({ settings, onSaved, onError }: {
  settings: { title: string; subtitle: string }
  onSaved: () => void
  onError: (e: unknown) => void
}) {
  const { token } = useAdminSession()
  const updateSettings = useMutation(api.shop.updateSettings)
  const [form, setForm] = useState(settings)
  const [saving, setSaving] = useState(false)
  const changed = JSON.stringify(form) !== JSON.stringify(settings)

  const save = async () => {
    setSaving(true)
    try {
      await updateSettings({ token, settings: form })
      onSaved()
    } catch (e) {
      onError(e)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card
      title="Shop page"
      description="The heading at the top of the Shop page."
      actions={
        <Button onClick={() => void save()} disabled={saving || !changed}>
          {saving ? 'Saving...' : 'Save'}
        </Button>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Heading">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} />
        </Field>
        <Field label="Text under the heading" className="md:col-span-2">
          <textarea value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} rows={2} className={`${inputClass} resize-y`} />
        </Field>
      </div>
    </Card>
  )
}
