import { useMemo, useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import type { FunctionReturnType } from 'convex/server'
import { api } from '../../../convex/_generated/api'
import { errorMessage, isUnauthorized, useAdminSession } from '../session'
import { IconButton } from '../editors'
import { Badge, Button, EmptyState, Icon, LoadingBlock, NoticeToast, PageHeader, Toggle, icons, inputClass, useNotice } from '../ui'

export type AdminProduct = FunctionReturnType<typeof api.products.adminList>[number]

interface ProductsPageProps {
  onEdit: (product: AdminProduct) => void
  onAdd: () => void
  onViewProduct: (slug: string) => void
}

const categories = ['All', 'Spices', 'Food', 'Herbal'] as const

export default function ProductsPage({ onEdit, onAdd, onViewProduct }: ProductsPageProps) {
  const { token, logout } = useAdminSession()
  const products = useQuery(api.products.adminList, { token })
  const setPublished = useMutation(api.products.setPublished)
  const move = useMutation(api.products.move)
  const remove = useMutation(api.products.remove)
  const { notice, success, error } = useNotice()

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<(typeof categories)[number]>('All')

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (products ?? []).filter(
      (product) =>
        (category === 'All' || product.category === category) &&
        (!query || product.name.toLowerCase().includes(query) || product.slug.includes(query))
    )
  }, [products, search, category])

  const run = async (action: () => Promise<unknown>, message?: string) => {
    try {
      await action()
      if (message) success(message)
    } catch (e) {
      if (isUnauthorized(e)) logout()
      else error(errorMessage(e))
    }
  }

  const confirmDelete = (product: AdminProduct) => {
    if (window.confirm(`Delete "${product.name}"? This removes it from the website and cannot be undone.`)) {
      void run(() => remove({ token, id: product._id }), `${product.name} deleted.`)
    }
  }

  // Moving only makes sense when the full, unfiltered list is shown.
  const canReorder = category === 'All' && !search.trim()

  return (
    <div>
      <PageHeader
        title="Products"
        description="Everything here appears on the Our Products page and on each product's own page."
        actions={
          <Button variant="gold" onClick={onAdd}>
            <Icon path={icons.plus} className="h-4 w-4" /> Add product
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className={`${inputClass} sm:max-w-xs`} />
        <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                category === item ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {!products ? (
        <LoadingBlock />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={products.length ? 'No products match your search' : 'No products yet'}
          description={products.length ? 'Try another name or category.' : 'Add your first product to show it on the website.'}
          action={products.length ? undefined : <Button variant="gold" onClick={onAdd}>Add product</Button>}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <ul className="divide-y divide-slate-100">
            {filtered.map((product, index) => (
              <li key={product._id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <button type="button" onClick={() => onEdit(product)} className="flex min-w-0 flex-1 items-center gap-4 text-left">
                  <img
                    src={product.image}
                    alt=""
                    onError={(e) => (e.currentTarget.src = '/assets/Logo/Nestraa-logo.png')}
                    className="h-16 w-16 shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{product.name}</p>
                    <p className="truncate text-xs text-slate-500">/products/{product.slug}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <Badge>{product.category}</Badge>
                      {product.price ? <Badge color="slate">LKR {product.price.toLocaleString()}</Badge> : null}
                      {product.isPremium ? <Badge color="gold">Premium</Badge> : null}
                      {product.discountActive ? <Badge color="red">{product.discountLabel || 'Discount'}</Badge> : null}
                    </div>
                  </div>
                </button>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="flex items-center gap-2">
                    <Toggle
                      checked={product.isPublished}
                      label={product.isPublished ? `Hide ${product.name}` : `Show ${product.name}`}
                      onChange={(isPublished) =>
                        void run(
                          () => setPublished({ token, id: product._id, isPublished }),
                          isPublished ? `${product.name} is now on the website.` : `${product.name} is hidden.`
                        )
                      }
                    />
                    <span className={`w-14 text-xs font-medium ${product.isPublished ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {product.isPublished ? 'Visible' : 'Hidden'}
                    </span>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {canReorder ? (
                      <>
                        <IconButton label="Move up" path={icons.up} disabled={index === 0} onClick={() => void run(() => move({ token, id: product._id, direction: 'up' }))} />
                        <IconButton label="Move down" path={icons.down} disabled={index === filtered.length - 1} onClick={() => void run(() => move({ token, id: product._id, direction: 'down' }))} />
                      </>
                    ) : null}
                    <IconButton label="View on website" path={icons.eye} onClick={() => onViewProduct(product.slug)} />
                    <IconButton label="Delete" path={icons.trash} onClick={() => confirmDelete(product)} danger />
                    <Button variant="secondary" size="sm" className="ml-1" onClick={() => onEdit(product)}>
                      <Icon path={icons.edit} className="h-3.5 w-3.5" /> Edit
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <NoticeToast notice={notice} />
    </div>
  )
}
