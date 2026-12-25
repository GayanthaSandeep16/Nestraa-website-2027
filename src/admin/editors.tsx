import { useRef, useState, type KeyboardEvent } from 'react'
import { useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import type { Id } from '../../convex/_generated/dataModel'
import { errorMessage, isUnauthorized, useAdminSession } from './session'
import { Button, Icon, Spinner, Toggle, icons, inputClass } from './ui'

// ---------- List of text entries (paragraphs, usage steps, tips...) ----------

export function ListEditor({ items, onChange, placeholder, addLabel = 'Add item', multiline = false }: {
  items: string[]
  onChange: (items: string[]) => void
  placeholder?: string
  addLabel?: string
  multiline?: boolean
}) {
  const update = (index: number, value: string) => onChange(items.map((item, i) => (i === index ? value : item)))
  const remove = (index: number) => onChange(items.filter((_, i) => i !== index))
  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir
    if (target < 0 || target >= items.length) return
    const next = [...items]
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }

  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div key={index} className="group flex items-start gap-2">
          <span className="mt-2.5 w-5 shrink-0 text-right text-xs font-semibold text-slate-400">{index + 1}.</span>
          {multiline ? (
            <textarea
              value={item}
              rows={2}
              onChange={(e) => update(index, e.target.value)}
              placeholder={placeholder}
              className={`${inputClass} resize-y`}
            />
          ) : (
            <input value={item} onChange={(e) => update(index, e.target.value)} placeholder={placeholder} className={inputClass} />
          )}
          <div className="flex shrink-0 items-center gap-0.5 pt-1">
            <IconButton label="Move up" path={icons.up} onClick={() => move(index, -1)} disabled={index === 0} />
            <IconButton label="Move down" path={icons.down} onClick={() => move(index, 1)} disabled={index === items.length - 1} />
            <IconButton label="Remove" path={icons.trash} onClick={() => remove(index)} danger />
          </div>
        </div>
      ))}
      <Button variant="secondary" size="sm" onClick={() => onChange([...items, ''])}>
        <Icon path={icons.plus} className="h-4 w-4" /> {addLabel}
      </Button>
    </div>
  )
}

export function IconButton({ label, path, onClick, disabled, danger }: {
  label: string
  path: string
  onClick: () => void
  disabled?: boolean
  danger?: boolean
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg p-1.5 transition disabled:cursor-not-allowed disabled:opacity-30 ${
        danger ? 'text-slate-400 hover:bg-red-50 hover:text-red-600' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
      }`}
    >
      <Icon path={path} className="h-4 w-4" />
    </button>
  )
}

// ---------- Short tags (e.g. "Hot", "Natural", "100g") ----------

export function ChipsInput({ values, onChange, placeholder }: {
  values: string[]
  onChange: (values: string[]) => void
  placeholder?: string
}) {
  const [draft, setDraft] = useState('')

  const add = () => {
    const value = draft.trim()
    if (value && !values.includes(value)) onChange([...values, value])
    setDraft('')
  }
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      add()
    } else if (e.key === 'Backspace' && !draft && values.length) {
      onChange(values.slice(0, -1))
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 focus-within:border-forest-600 focus-within:ring-4 focus-within:ring-forest-600/10">
      {values.map((value) => (
        <span key={value} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 py-1 pl-2.5 pr-1 text-sm text-slate-700">
          {value}
          <button
            type="button"
            aria-label={`Remove ${value}`}
            onClick={() => onChange(values.filter((v) => v !== value))}
            className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
          >
            <Icon path={icons.close} className="h-3.5 w-3.5" />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={add}
        placeholder={values.length ? 'Add more...' : placeholder}
        className="min-w-[120px] flex-1 border-0 bg-transparent px-1.5 py-1 text-sm text-slate-900 outline-none placeholder:text-slate-400"
      />
    </div>
  )
}

// ---------- Image uploads (stored in Convex file storage) ----------

// Resizes and converts images to WebP before upload so pages stay fast.
// With `square`, the centre of the image is cropped to a square.
async function compressImage(file: File, maxSize: number, square: boolean): Promise<Blob> {
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') return file
  const bitmap = await createImageBitmap(file)
  let sx = 0
  let sy = 0
  let sw = bitmap.width
  let sh = bitmap.height
  if (square) {
    const side = Math.min(sw, sh)
    sx = (sw - side) / 2
    sy = (sh - side) / 2
    sw = sh = side
  }
  const scale = Math.min(1, maxSize / Math.max(sw, sh))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(sw * scale)
  canvas.height = Math.round(sh * scale)
  canvas.getContext('2d')?.drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85))
  return blob ?? file
}

function useImageUploader() {
  const { token, logout } = useAdminSession()
  const generateUploadUrl = useMutation(api.files.generateUploadUrl)
  const getUploadedUrl = useMutation(api.files.getUploadedUrl)

  return async (file: File, options: { maxSize: number; square: boolean }) => {
    try {
      const blob = await compressImage(file, options.maxSize, options.square)
      const uploadUrl = await generateUploadUrl({ token })
      const response = await fetch(uploadUrl, { method: 'POST', headers: { 'Content-Type': blob.type }, body: blob })
      if (!response.ok) throw new Error('Upload failed. Please try again.')
      const { storageId } = (await response.json()) as { storageId: Id<'_storage'> }
      const url = await getUploadedUrl({ token, storageId })
      if (!url) throw new Error('Please upload a JPG, PNG, WebP or GIF image under 5 MB.')
      return url
    } catch (error) {
      if (isUnauthorized(error)) logout()
      throw new Error(errorMessage(error))
    }
  }
}

export function ImageUpload({ value, onChange, square = false, maxSize = 1600, label = 'Upload image', onError }: {
  value?: string
  onChange: (url: string | undefined) => void
  square?: boolean
  maxSize?: number
  label?: string
  onError?: (message: string) => void
}) {
  const upload = useImageUploader()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [uploading, setUploading] = useState(false)
  const [showLink, setShowLink] = useState(false)

  const handleFile = async (file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      onError?.('Please choose an image file (JPG, PNG or WebP).')
      return
    }
    setUploading(true)
    try {
      onChange(await upload(file, { maxSize, square }))
    } catch (error) {
      onError?.(errorMessage(error))
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          void handleFile(e.dataTransfer.files[0])
        }}
        className={`relative overflow-hidden rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 ${
          square ? 'aspect-square max-w-xs' : 'aspect-[4/3] max-w-md'
        }`}
      >
        {value ? (
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-500 transition hover:bg-slate-100"
          >
            <Icon path={icons.upload} className="h-8 w-8 text-slate-400" />
            <span className="text-sm font-semibold">{label}</span>
            <span className="text-xs">Click or drag an image here{square ? ' · cropped to a square' : ''}</span>
          </button>
        )}
        {uploading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80">
            <Spinner className="h-7 w-7" />
          </div>
        ) : null}
      </div>

      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => void handleFile(e.target.files?.[0])} />

      <div className="mt-3 flex flex-wrap gap-2">
        {value ? (
          <>
            <Button variant="secondary" size="sm" onClick={() => inputRef.current?.click()} disabled={uploading}>
              <Icon path={icons.upload} className="h-4 w-4" /> Replace
            </Button>
            <Button variant="danger" size="sm" onClick={() => onChange(undefined)} disabled={uploading}>
              <Icon path={icons.trash} className="h-4 w-4" /> Remove
            </Button>
          </>
        ) : null}
        <Button variant="ghost" size="sm" onClick={() => setShowLink((show) => !show)}>
          {showLink ? 'Hide image link' : 'Use an image link instead'}
        </Button>
      </div>
      {showLink ? (
        <input
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value || undefined)}
          placeholder="https://..."
          className={`${inputClass} mt-2`}
        />
      ) : null}
    </div>
  )
}

export function GalleryEditor({ images, onChange, onError }: {
  images: string[]
  onChange: (images: string[]) => void
  onError?: (message: string) => void
}) {
  const upload = useImageUploader()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [uploading, setUploading] = useState(0)

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return
    const list = Array.from(files).filter((file) => file.type.startsWith('image/'))
    setUploading(list.length)
    const urls: string[] = []
    for (const file of list) {
      try {
        urls.push(await upload(file, { maxSize: 1400, square: false }))
      } catch (error) {
        onError?.(errorMessage(error))
      }
      setUploading((count) => count - 1)
    }
    if (urls.length) onChange([...images, ...urls])
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {images.map((src, index) => (
        <div key={`${src}-${index}`} className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <img src={src} alt="" className="h-full w-full object-cover" />
          <button
            type="button"
            aria-label="Remove image"
            onClick={() => onChange(images.filter((_, i) => i !== index))}
            className="absolute right-2 top-2 rounded-lg bg-white/90 p-1.5 text-slate-600 shadow opacity-0 transition hover:text-red-600 group-hover:opacity-100 focus:opacity-100"
          >
            <Icon path={icons.trash} className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading > 0}
        className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-500 transition hover:bg-slate-100"
      >
        {uploading > 0 ? <Spinner /> : <Icon path={icons.plus} className="h-6 w-6 text-slate-400" />}
        <span className="text-xs font-semibold">{uploading > 0 ? `Uploading ${uploading}...` : 'Add photos'}</span>
      </button>
      <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => void handleFiles(e.target.files)} />
    </div>
  )
}

// ---------- YouTube / video links ----------

export function youtubeId(link: string) {
  try {
    const url = new URL(link)
    if (url.hostname.includes('youtu.be')) return url.pathname.slice(1) || null
    if (url.hostname.includes('youtube.com')) {
      return url.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1] ?? url.searchParams.get('v')
    }
  } catch {
    return null
  }
  return null
}

// Accepts links copied without "https://", e.g. "youtu.be/abc" or "www.youtube.com/watch?v=abc".
export function normalizeVideoLink(value: string) {
  const link = value.trim()
  if (!link) return ''
  return /^https?:\/\//i.test(link) ? link : `https://${link}`
}

function isValidLink(link: string) {
  try {
    return Boolean(new URL(link).hostname.includes('.'))
  } catch {
    return false
  }
}

export function VideoLinksEditor({ links, onChange }: { links: string[]; onChange: (links: string[]) => void }) {
  const [draft, setDraft] = useState('')
  const draftLink = normalizeVideoLink(draft)
  const draftValid = !draftLink || isValidLink(draftLink)

  // Adds the link to the list. Also runs on paste and when leaving the box,
  // so a pasted link is never lost by pressing Save without pressing Add.
  const add = (value = draft) => {
    const link = normalizeVideoLink(value)
    if (!link || !isValidLink(link)) return
    if (!links.includes(link)) onChange([...links, link])
    setDraft('')
  }

  return (
    <div className="space-y-3">
      {links.map((link, index) => {
        const id = youtubeId(link)
        return (
          <div key={`${link}-${index}`} className="flex items-center gap-3 rounded-xl border border-slate-200 p-2.5">
            {id ? (
              <img src={`https://img.youtube.com/vi/${id}/mqdefault.jpg`} alt="" className="h-14 w-24 shrink-0 rounded-lg object-cover" />
            ) : (
              <span className="flex h-14 w-24 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-500">Link</span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-800">{link}</p>
              <p className="text-xs text-slate-500">{id ? 'YouTube video, plays on the product page' : 'Opens as a link'}</p>
            </div>
            <a href={link} target="_blank" rel="noreferrer" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" title="Open">
              <Icon path={icons.external} className="h-4 w-4" />
            </a>
            <IconButton label="Remove video" path={icons.trash} onClick={() => onChange(links.filter((_, i) => i !== index))} danger />
          </div>
        )
      })}

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add()
            }
          }}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData('text')
            if (isValidLink(normalizeVideoLink(pasted))) {
              e.preventDefault()
              add(pasted)
            }
          }}
          onBlur={() => add()}
          placeholder="Paste a YouTube link, e.g. https://www.youtube.com/watch?v=..."
          className={`${inputClass} ${draftValid ? '' : 'border-red-300 focus:border-red-400 focus:ring-red-400/10'}`}
        />
        <Button variant="secondary" onClick={() => add()} disabled={!draft.trim() || !draftValid}>
          <Icon path={icons.plus} className="h-4 w-4" /> Add video
        </Button>
      </div>
      {!draftValid ? (
        <p className="text-xs text-red-600">That doesn&rsquo;t look like a web link, e.g. https://www.youtube.com/watch?v=...</p>
      ) : (
        <p className="text-xs text-slate-500">Pasted links are added to the list straight away. Press &ldquo;Save changes&rdquo; at the bottom to publish them.</p>
      )}
    </div>
  )
}

// ---------- Pack sizes with their own price and stock (Shop page) ----------

// Price is kept as text while typing; ProductEditor turns it into a number when saving.
export type VariantRow = { size: string; price: string; inStock: boolean; discountPercent: string }

const presetSizes = {
  solid: ['50g', '100g', '250g', '500g', '1kg'],
  liquid: ['100ml', '250ml', '500ml', '1L']
}

export function VariantsEditor({ rows, onChange, sizeType, showDiscount }: {
  rows: VariantRow[]
  onChange: (rows: VariantRow[]) => void
  sizeType: 'solid' | 'liquid'
  showDiscount: boolean
}) {
  const columns = showDiscount ? 'sm:grid-cols-[1fr_1fr_90px_130px_96px]' : 'sm:grid-cols-[1fr_1fr_130px_96px]'
  const update = (index: number, patch: Partial<VariantRow>) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)))
  const remove = (index: number) => onChange(rows.filter((_, i) => i !== index))
  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir
    if (target < 0 || target >= rows.length) return
    const next = [...rows]
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }
  const add = (size = '') => onChange([...rows, { size, price: '', inStock: true, discountPercent: '' }])

  const used = new Set(rows.map((row) => row.size.trim().toLowerCase()))
  const suggestions = presetSizes[sizeType].filter((size) => !used.has(size.toLowerCase()))

  return (
    <div className="space-y-2">
      {rows.length ? (
        <div className={`hidden gap-3 px-1 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:grid ${columns}`}>
          <span>Size</span>
          <span>Price (LKR)</span>
          {showDiscount ? <span>% off</span> : null}
          <span>Availability</span>
          <span />
        </div>
      ) : null}
      {rows.map((row, index) => {
        const priceMissing = row.size.trim() !== '' && row.price.trim() === ''
        return (
          <div key={index} className={`grid grid-cols-2 items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:border-0 sm:bg-transparent sm:p-1 ${columns}`}>
            <input
              value={row.size}
              onChange={(e) => update(index, { size: e.target.value })}
              placeholder={sizeType === 'liquid' ? 'e.g. 250ml' : 'e.g. 100g'}
              aria-label="Size"
              className={inputClass}
            />
            <input
              value={row.price}
              onChange={(e) => update(index, { price: e.target.value.replace(/[^\d.]/g, '') })}
              inputMode="decimal"
              placeholder="e.g. 450"
              aria-label={`Price for ${row.size || 'this size'}`}
              className={`${inputClass} ${priceMissing ? 'border-red-300' : ''}`}
            />
            {showDiscount ? (
              <input
                value={row.discountPercent}
                onChange={(e) => update(index, { discountPercent: e.target.value.replace(/\D/g, '') })}
                inputMode="numeric"
                placeholder="% off"
                aria-label={`Percent off for ${row.size || 'this size'}`}
                className={inputClass}
              />
            ) : null}
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <Toggle checked={row.inStock} onChange={(inStock) => update(index, { inStock })} />
              <span className={row.inStock ? 'text-emerald-700' : 'text-slate-500'}>{row.inStock ? 'In stock' : 'Out of stock'}</span>
            </label>
            <div className="flex items-center justify-end gap-0.5">
              <IconButton label="Move up" path={icons.up} onClick={() => move(index, -1)} disabled={index === 0} />
              <IconButton label="Move down" path={icons.down} onClick={() => move(index, 1)} disabled={index === rows.length - 1} />
              <IconButton label="Remove size" path={icons.trash} onClick={() => remove(index)} danger />
            </div>
          </div>
        )
      })}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button variant="secondary" size="sm" onClick={() => add()}>
          <Icon path={icons.plus} className="h-4 w-4" /> Add size
        </Button>
        {suggestions.map((size) => (
          <button
            key={size}
            type="button"
            onClick={() => add(size)}
            className="rounded-lg border border-dashed border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-forest-600 hover:text-forest-800"
          >
            + {size}
          </button>
        ))}
      </div>
    </div>
  )
}
