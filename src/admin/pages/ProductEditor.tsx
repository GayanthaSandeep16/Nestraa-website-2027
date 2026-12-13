import { useState, type ReactNode } from 'react'
import { useMutation } from 'convex/react'
import { api } from '../../../convex/_generated/api'
import { errorMessage, isUnauthorized, useAdminSession } from '../session'
import { ChipsInput, GalleryEditor, ImageUpload, ListEditor, VideoLinksEditor } from '../editors'
import { Button, Card, Field, Icon, NoticeToast, Toggle, icons, inputClass, useNotice } from '../ui'
import type { AdminProduct } from './ProductsPage'

type Category = 'Spices' | 'Food' | 'Herbal'

// Form state mirrors convex/lib/products.ts `productInput`. Prices and sizes are edited in Admin → Shop.
type ProductForm = {
  slug: string
  name: string
  category: Category
  image: string
  heroTitle: string
  shortDescription: string
  tags: string[]
  descriptionTitle: string
  description: string[]
  usage: string[]
  ingredients: string[]
  storage: string[]
  nutrition: string[]
  proTip: string[]
  gallery: string[]
  cookingVideos: string[]
  recipes: string[]
  isPremium: boolean
  isPublished: boolean
}

function toForm(product?: AdminProduct): ProductForm {
  return {
    slug: product?.slug ?? '',
    name: product?.name ?? '',
    category: product?.category ?? 'Spices',
    image: product?.image ?? '',
    heroTitle: product?.heroTitle ?? '',
    shortDescription: product?.shortDescription ?? '',
    tags: product?.tags ?? [],
    descriptionTitle: product?.descriptionTitle ?? '',
    description: product?.description ?? [],
    usage: product?.usage ?? [],
    ingredients: product?.ingredients ?? [],
    storage: product?.storage ?? [],
    nutrition: product?.nutrition ?? [],
    proTip: product?.proTip ?? [],
    gallery: product?.gallery ?? [],
    cookingVideos: product?.cookingVideos ?? [],
    recipes: product?.recipes ?? [],
    isPremium: product?.isPremium ?? false,
    isPublished: product?.isPublished ?? true
  }
}

const toSlug = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const sections = [
  { id: 'basics', label: 'Basic details' },
  { id: 'images', label: 'Photos' },
  { id: 'header', label: 'Page header' },
  { id: 'content', label: 'Product tabs' },
  { id: 'videos', label: 'Videos & recipes' }
]

interface ProductEditorProps {
  product?: AdminProduct
  onClose: () => void
  onViewProduct: (slug: string) => void
  onOpenShop: () => void
}

export default function ProductEditor({ product, onClose, onViewProduct, onOpenShop }: ProductEditorProps) {
  const { token, logout } = useAdminSession()
  const saveProduct = useMutation(api.products.save)
  const { notice, success, error } = useNotice()

  const [form, setForm] = useState<ProductForm>(() => toForm(product))
  const [savedId, setSavedId] = useState(product?._id)
  // New products get their link from the name until the admin edits the link by hand.
  const [slugEdited, setSlugEdited] = useState(Boolean(product))
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  const set = <K extends keyof ProductForm>(key: K, value: ProductForm[K]) => {
    setDirty(true)
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'name' && !slugEdited) next.slug = toSlug(String(value))
      return next
    })
  }

  const save = async () => {
    if (!form.name.trim()) return error('Please enter a product name.')
    if (!toSlug(form.slug || form.name)) return error('Please enter a product link.')

    setSaving(true)
    try {
      const id = await saveProduct({
        token,
        id: savedId,
        product: {
          ...form,
          slug: toSlug(form.slug || form.name)
        }
      })
      setSavedId(id)
      setForm((prev) => ({ ...prev, slug: toSlug(prev.slug || prev.name) }))
      setDirty(false)
      success(savedId ? 'Changes saved. The website is updated.' : 'Product added to the website.')
    } catch (e) {
      if (isUnauthorized(e)) logout()
      else error(errorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  const close = () => {
    if (dirty && !window.confirm('You have unsaved changes. Leave without saving?')) return
    onClose()
  }

  const jump = (id: string) => document.getElementById(`editor-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div className="pb-28">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button type="button" onClick={close} aria-label="Back to products" className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50">
            <Icon path={icons.back} className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{savedId ? form.name || 'Edit product' : 'New product'}</h1>
            <p className="text-sm text-slate-500">Everything shown on the product&rsquo;s page on the website.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {savedId ? (
            <Button variant="secondary" onClick={() => onViewProduct(form.slug)} disabled={!form.isPublished}>
              <Icon path={icons.eye} className="h-4 w-4" /> View on website
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[200px_1fr]">
        {/* Section shortcuts */}
        <nav className="hidden lg:block">
          <ul className="sticky top-24 space-y-1">
            {sections.map((section) => (
              <li key={section.id}>
                <button
                  type="button"
                  onClick={() => jump(section.id)}
                  className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-600 transition hover:bg-white hover:text-slate-900"
                >
                  {section.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-6">
          <Section id="basics" title="Basic details" description="Name, link and where the product appears.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Product name *">
                <input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Chilli Powder" className={inputClass} />
              </Field>
              <Field label="Category">
                <select value={form.category} onChange={(e) => set('category', e.target.value as Category)} className={inputClass}>
                  <option value="Spices">Spices</option>
                  <option value="Herbal">Herbal</option>
                  <option value="Food">Food</option>
                </select>
              </Field>
              <Field label="Page link *" hint={`Website address: nestraa.lk/products/${toSlug(form.slug) || '...'} (QR codes use this, so avoid changing it after printing).`} className="sm:col-span-2">
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 focus-within:border-forest-600 focus-within:ring-4 focus-within:ring-forest-600/10">
                  <span className="pl-3.5 text-sm text-slate-500">/products/</span>
                  <input
                    value={form.slug}
                    onChange={(e) => {
                      setSlugEdited(true)
                      set('slug', e.target.value)
                    }}
                    onBlur={() => setForm((prev) => ({ ...prev, slug: toSlug(prev.slug) }))}
                    placeholder="chilli-powder"
                    className="w-full rounded-r-xl bg-transparent px-1 py-2.5 text-sm text-slate-900 outline-none"
                  />
                </div>
              </Field>
            </div>
            <div className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <Toggle
                checked={form.isPublished}
                onChange={(value) => set('isPublished', value)}
                label="Show on website"
                description="When off, the product is hidden from Our Products, the Shop, the home page and its own page."
              />
              <Toggle checked={form.isPremium} onChange={(v) => set('isPremium', v)} label="Premium label" description='Shows a gold "Premium" label on the product card.' />
            </div>
            <div className="mt-4 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-amber-900">Prices, pack sizes, stock and offer labels are set in the Shop section.</p>
              <Button variant="secondary" size="sm" onClick={() => (!dirty || window.confirm('You have unsaved changes. Leave without saving?')) && onOpenShop()}>
                <Icon path={icons.shop} className="h-4 w-4" /> Go to Shop
              </Button>
            </div>
          </Section>

          <Section id="images" title="Photos" description="The main photo is used on cards and at the top of the product page.">
            <div className="grid gap-6 md:grid-cols-[auto_1fr]">
              <div>
                <p className="mb-1.5 text-sm font-medium text-slate-700">Main photo</p>
                <ImageUpload value={form.image || undefined} onChange={(url) => set('image', url ?? '')} label="Upload main photo" onError={error} />
              </div>
              <div>
                <p className="mb-1.5 text-sm font-medium text-slate-700">Gallery</p>
                <p className="mb-3 text-xs text-slate-500">Shown in the Gallery tab. You can select several photos at once.</p>
                <GalleryEditor images={form.gallery} onChange={(gallery) => set('gallery', gallery)} onError={error} />
              </div>
            </div>
          </Section>

          <Section id="header" title="Page header" description="The large title and short text at the top of the product page.">
            <div className="grid gap-4">
              <Field label="Header title" hint="The first word shows in white, the rest in gold. Leave empty to use the product name.">
                <input value={form.heroTitle} onChange={(e) => set('heroTitle', e.target.value)} placeholder={form.name || 'Chilli Powder'} className={inputClass} />
              </Field>
              <Field label="Short description" hint="One or two sentences.">
                <textarea value={form.shortDescription} onChange={(e) => set('shortDescription', e.target.value)} rows={3} className={`${inputClass} resize-y`} />
              </Field>
              <Field label="Tags" hint="Press Enter after each tag, e.g. Hot, Natural, Premium.">
                <ChipsInput values={form.tags} onChange={(tags) => set('tags', tags)} placeholder="Type a tag and press Enter" />
              </Field>
            </div>
          </Section>

          <Section id="content" title="Product tabs" description="The content of each tab on the product page.">
            <div className="space-y-7">
              <SubSection title="Description tab">
                <Field label="Heading" className="mb-3">
                  <input value={form.descriptionTitle} onChange={(e) => set('descriptionTitle', e.target.value)} placeholder="e.g. Bold Heat for Authentic Sri Lankan Taste" className={inputClass} />
                </Field>
                <ListEditor items={form.description} onChange={(v) => set('description', v)} multiline placeholder="A paragraph about the product..." addLabel="Add paragraph" />
              </SubSection>
              <SubSection title="Usage tab">
                <ListEditor items={form.usage} onChange={(v) => set('usage', v)} multiline placeholder="How to use it..." addLabel="Add usage point" />
              </SubSection>
              <SubSection title="Ingredients">
                <ListEditor items={form.ingredients} onChange={(v) => set('ingredients', v)} placeholder="e.g. 100% dried red chillies" addLabel="Add ingredient" />
              </SubSection>
              <SubSection title="Nutrition facts" hint='Write each as "Label: value", e.g. "Energy: 282 kcal".'>
                <ListEditor items={form.nutrition} onChange={(v) => set('nutrition', v)} placeholder="Energy: 282 kcal" addLabel="Add nutrition fact" />
              </SubSection>
              <SubSection title="Storage tab">
                <ListEditor items={form.storage} onChange={(v) => set('storage', v)} multiline placeholder="e.g. Store in an airtight container..." addLabel="Add storage tip" />
              </SubSection>
              <SubSection title="Pro tip tab">
                <ListEditor items={form.proTip} onChange={(v) => set('proTip', v)} multiline placeholder="A tip for the best results..." addLabel="Add tip" />
              </SubSection>
            </div>
          </Section>

          <Section id="videos" title="Videos & recipes" description="Shown in the Cooking tab. YouTube links play right on the page.">
            <div className="space-y-7">
              <SubSection title="Cooking videos">
                <VideoLinksEditor links={form.cookingVideos} onChange={(v) => set('cookingVideos', v)} />
              </SubSection>
              <SubSection title="Recipes">
                <ListEditor items={form.recipes} onChange={(v) => set('recipes', v)} multiline placeholder="A short recipe or serving idea..." addLabel="Add recipe" />
              </SubSection>
            </div>
          </Section>

        </div>
      </div>

      {/* Save bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-8px_30px_rgba(15,23,42,0.06)] lg:left-64">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <p className={`text-sm ${dirty ? 'font-medium text-amber-600' : 'text-slate-500'}`}>{dirty ? 'Unsaved changes' : savedId ? 'All changes saved' : 'New product'}</p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={close}>
              {dirty ? 'Cancel' : 'Back to products'}
            </Button>
            <Button onClick={() => void save()} disabled={saving || (!dirty && Boolean(savedId))}>
              {saving ? 'Saving...' : savedId ? 'Save changes' : 'Add product'}
            </Button>
          </div>
        </div>
      </div>

      <NoticeToast notice={notice} />
    </div>
  )
}

function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
  return (
    <div id={`editor-${id}`} className="scroll-mt-24">
      <Card title={title} description={description}>
        {children}
      </Card>
    </div>
  )
}

function SubSection({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
      <div className="mt-3">{children}</div>
    </div>
  )
}
