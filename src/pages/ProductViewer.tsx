import { useState } from 'react'
import type { Product } from '../data/products'
import { isSafeUrl, isYouTubeHost } from '../../convex/lib/url'

interface ProductViewerProps {
  product: Product
  onBack?: () => void
  onBuy: (slug: string) => void
}

type TabKey =
  | 'Description'
  | 'Usage'
  | 'Ingredients & Nutrition'
  | 'Storage'
  | 'Pro Tip'
  | 'Gallery'
  | 'Cooking'

const tabs: TabKey[] = [
  'Description',
  'Usage',
  'Ingredients & Nutrition',
  'Storage',
  'Pro Tip',
  'Gallery',
  'Cooking',
]

export default function ProductViewer({ product, onBack, onBuy }: ProductViewerProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('Description')

  const tabId = (tab: string) => tab.toLowerCase().replaceAll(' ', '-').replaceAll('&', '')

  const galleryImages =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : [product.image, product.image, product.image]

  const getEmbedSrc = (videoLink: string) => {
    try {
      const url = new URL(videoLink)
      if (url.protocol !== 'https:' || !isYouTubeHost(url.hostname)) return ''
      if (/youtube\.com$/i.test(url.hostname)) {
        // Shorts links look like youtube.com/shorts/<id>
        const shortsId = url.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1]
        if (shortsId) return `https://www.youtube.com/embed/${shortsId}`
        const videoId = url.searchParams.get('v')
        return videoId ? `https://www.youtube.com/embed/${encodeURIComponent(videoId)}` : ''
      }
      return `https://www.youtube.com/embed/${encodeURIComponent(url.pathname.slice(1))}`
    } catch {
      return ''
    }
    return ''
  }

  const renderTabPanel = () => {
    switch (activeTab) {
      case 'Usage':
        return (
          <div className="space-y-5">
            {product.usage.map((item) => (
              <p key={item} className="text-slate-300">
                {item}
              </p>
            ))}
          </div>
        )
      case 'Ingredients & Nutrition':
        return (
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <InfoBox title="Ingredients" items={product.ingredients} />
            <div className="rounded-[1.5rem] border border-white/10 bg-[#112b21] p-6 shadow-xl shadow-black/20">
              <h3 className="mb-5 text-xl font-bold text-white">Nutrition Facts</h3>
              <p className="mb-5 text-sm text-slate-400">Per 100g serving</p>
              <div className="space-y-4">
                {product.nutrition.map((item) => {
                  const [label, value] = item.includes(':')
                    ? item.split(':').map((part) => part.trim())
                    : [item, '']
                  return (
                    <div key={item} className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                      <span className="text-sm text-slate-300">{label}</span>
                      <span className="text-sm font-semibold text-white">{value}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )
      case 'Storage':
        return (
          <div className="space-y-5">
            {product.storage.map((item) => (
              <p key={item} className="text-slate-300">
                {item}
              </p>
            ))}
          </div>
        )
      case 'Pro Tip':
        return (
          <div className="space-y-5">
            {product.proTip.map((tip) => (
              <div
                key={tip}
                className="rounded-3xl border border-white/10 bg-white/5 p-5 text-slate-300 shadow-sm"
              >
                <p className="text-lg font-semibold text-white">Tip</p>
                <p className="mt-2 leading-7">{tip}</p>
              </div>
            ))}
          </div>
        )
      case 'Gallery':
        return (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {galleryImages.map((src, index) => (
              <div
                key={`${src}-${index}`}
                className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/5 shadow-xl"
              >
                <img
                  src={src}
                  alt={`${product.name} gallery ${index + 1}`}
                  className="h-44 w-full object-cover"
                />
              </div>
            ))}
          </div>
        )
      case 'Cooking':
        return (
          <div className="space-y-8">
            <div className="grid gap-6 lg:grid-cols-2">
              {product.cookingVideos.length > 0 ? (
                product.cookingVideos.map((videoLink) => {
                  const embedSrc = getEmbedSrc(videoLink)
                  return (
                    <div
                      key={videoLink}
                      className="rounded-3xl border border-white/10 bg-white/5 p-4 shadow-xl"
                    >
                      {embedSrc ? (
                        <iframe
                          title={videoLink}
                          src={embedSrc}
                          className="aspect-video w-full rounded-3xl"
                          allowFullScreen
                        />
                      ) : isSafeUrl(videoLink) ? (
                        <a
                          href={videoLink}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#D4A017] underline"
                        >
                          View cooking video
                        </a>
                      ) : null}
                    </div>
                  )
                })
              ) : (
                <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-slate-300">
                  No cooking videos available for this product yet.
                </div>
              )}
            </div>

            <div className="space-y-4">
              {product.recipes.length > 0 ? (
                product.recipes.map((recipe) => (
                  <div
                    key={recipe}
                    className="rounded-3xl border border-white/10 bg-[#0c2218] p-6"
                  >
                    <p className="text-slate-300 leading-7">{recipe}</p>
                  </div>
                ))
              ) : (
                <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-slate-300">
                  No recipes added yet.
                </div>
              )}
            </div>
          </div>
        )
      case 'Description':
      default:
        return (
          <div className="space-y-5">
            {product.description.map((text) => (
              <p key={text} className="text-slate-300">
                {text}
              </p>
            ))}
          </div>
        )
    }
  }

  return (
    <main className="min-h-screen bg-[#07140e] text-slate-100">
      <section className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(circle_at_top_left,_rgba(212,160,23,0.24),_transparent_35%),linear-gradient(135deg,_#07140e_0%,_#0a2219_60%,_#07140e_100%)] px-6 py-16 text-white">
        <div className="mx-auto flex max-w-6xl justify-start">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="mb-6 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              ← Back to products
            </button>
          ) : null}
        </div>

        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
          <div>
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.35em] text-[#D4A017]">
              {product.category}
            </p>

            <h1 className="text-5xl font-semibold md:text-7xl">
              {product.heroTitle.split(' ')[0]} <br />
              <span className="text-[#D4A017]">
                {product.heroTitle.split(' ').slice(1).join(' ')}
              </span>
            </h1>

            <div className="my-6 h-1 w-16 bg-[#D4A017]" />

            <p className="max-w-xl text-lg leading-8 text-slate-300">
              {product.shortDescription}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#D4A017]/40 bg-[#D4A017]/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#f6d06b]"
                >
                  {tag}
                </span>
              ))}
            </div>

            {product.inShop !== false ? (
              <button
                type="button"
                onClick={() => onBuy(product.slug)}
                className="mt-8 w-full rounded-full bg-[#D4A017] px-8 py-4 text-sm font-bold text-forest-950 transition hover:bg-gold-light sm:w-auto"
              >
                Buy now · Cash on delivery
              </button>
            ) : null}
          </div>

          <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/10 p-4 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <img
              src={product.image}
              alt={product.name}
              className="h-[360px] w-full rounded-[1.5rem] object-cover"
            />
          </div>
        </div>
      </section>

      <section className="sticky top-24 z-20 border-b border-white/10 bg-[rgba(15,42,34,0.95)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-3 px-6 py-4">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveTab(tab)
                window.history.replaceState(null, '', `#${tabId(tab)}`)
              }}
              className={`min-w-[140px] rounded-full border px-5 py-3 text-sm font-semibold uppercase tracking-[0.24em] transition ${
                activeTab === tab
                  ? 'border-[#D4A017] bg-white/10 text-[#D4A017] shadow-[0_0_0_1px_rgba(212,160,23,0.35)]'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-[#D4A017] hover:text-[#D4A017]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="rounded-[2rem] border border-white/10 bg-[rgba(255,255,255,0.06)] p-8 shadow-2xl shadow-black/30 backdrop-blur-xl">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-[#D4A017]">
                {activeTab}
              </p>
              <h2 className="mt-3 text-3xl font-bold text-white">
                {activeTab === 'Description' && 'Product Overview'}
                {activeTab === 'Usage' && 'How to Use'}
                {activeTab === 'Ingredients & Nutrition' && 'Ingredients and Nutrition'}
                {activeTab === 'Storage' && 'Storage Instructions'}
                {activeTab === 'Pro Tip' && 'Pro Tips for Best Results'}
                {activeTab === 'Gallery' && 'Product Gallery'}
                {activeTab === 'Cooking' && 'Cooking Videos and Recipes'}
              </h2>
            </div>
            <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
              Showing {activeTab}
            </div>
          </div>

          <div>{renderTabPanel()}</div>
        </div>
      </section>

      <footer className="bg-[#07140e] py-8 text-center text-sm text-slate-400">
        © 2026 Nestraa (Private) Limited • www.nestraa.lk
      </footer>
    </main>
  )
}

function InfoBox({
  title,
  items,
  id,
}: {
  title: string;
  items: string[];
  id?: string;
}) {
  return (
    <div id={id} className="rounded-[1.5rem] border border-white/10 bg-[#112b21] p-6 shadow-xl shadow-black/20">
      <h3 className="mb-5 text-xl font-bold text-white">{title}</h3>

      <div className="space-y-4">
        {items.map((item) => (
          <div key={item} className="flex gap-3 rounded-2xl bg-white/5 p-4">
            <span className="mt-1 h-3 w-3 rounded-full bg-[#D4A017]" />
            <p className="text-sm leading-6 text-slate-300">{item}</p>
          </div>
        ))}
      </div>
    </div>
  )
}