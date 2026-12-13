import { useEffect, useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../../../convex/_generated/api'
import { errorMessage, isUnauthorized, useAdminSession } from '../session'
import { ImageUpload, ListEditor } from '../editors'
import { Badge, Button, Card, Field, LoadingBlock, NoticeToast, PageHeader, Toggle, inputClass, useNotice } from '../ui'

type Promo = { enabled: boolean; imageUrl?: string; title?: string; linkUrl?: string }

export default function HomeSettingsPage() {
  const { token, logout } = useAdminSession()
  const home = useQuery(api.site.getHome)
  const saveLiveItems = useMutation(api.site.updateLiveItems)
  const savePromo = useMutation(api.site.updatePromo)
  const { notice, success, error } = useNotice()

  const [liveItems, setLiveItems] = useState<string[] | null>(null)
  const [promo, setPromo] = useState<Promo | null>(null)
  const [saving, setSaving] = useState<'live' | 'promo' | null>(null)

  // Load the saved values into the form once.
  useEffect(() => {
    if (home && liveItems === null) setLiveItems(home.liveItems)
    if (home && promo === null) setPromo(home.promo)
  }, [home, liveItems, promo])

  if (!home || !liveItems || !promo) return <LoadingBlock />

  const liveChanged = JSON.stringify(liveItems) !== JSON.stringify(home.liveItems)
  const promoChanged = JSON.stringify(promo) !== JSON.stringify(home.promo)

  const handle = async (kind: 'live' | 'promo', run: () => Promise<unknown>, message: string) => {
    setSaving(kind)
    try {
      await run()
      success(message)
    } catch (e) {
      if (isUnauthorized(e)) logout()
      else error(errorMessage(e))
    } finally {
      setSaving(null)
    }
  }

  const saveLive = () =>
    handle('live', () => saveLiveItems({ token, liveItems }), 'Live bar saved. It is now showing on the home page.')

  const savePromotion = (next: Promo = promo) =>
    handle('promo', () => savePromo({ token, promo: next }), next.enabled ? 'Promotion is on.' : 'Promotion saved.')

  // The on/off switch saves straight away, like a light switch.
  const togglePromo = (enabled: boolean) => {
    if (enabled && !promo.imageUrl) {
      error('Upload a promotion image first.')
      return
    }
    const next = { ...promo, enabled }
    setPromo(next)
    void savePromotion(next)
  }

  const previewItems = liveItems.filter((item) => item.trim())

  return (
    <div>
      <PageHeader title="Home Page" description="Edit the scrolling live bar and the startup promotion popup." />

      <div className="grid gap-6 xl:grid-cols-2">
        <Card
          title="Live bar"
          description="Short messages that scroll under the hero section."
          actions={
            <Button onClick={saveLive} disabled={!liveChanged || saving === 'live'}>
              {saving === 'live' ? 'Saving...' : 'Save live bar'}
            </Button>
          }
        >
          <div className="mb-5 overflow-hidden rounded-xl bg-forest-950 px-4 py-3">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">Preview</p>
            <p className="truncate text-sm font-medium tracking-[0.12em] text-white/85">
              {previewItems.length ? previewItems.map((item) => `✦ ${item}`).join('   ') : 'No messages yet'}
            </p>
          </div>

          <ListEditor items={liveItems} onChange={setLiveItems} placeholder="e.g. Free shipping over Rs. 2500" addLabel="Add message" />
          {liveChanged ? <p className="mt-3 text-xs font-medium text-amber-600">You have unsaved changes.</p> : null}
        </Card>

        <Card
          title="Startup promotion"
          description="A square image shown in a popup when visitors open the home page."
          actions={promo.enabled ? <Badge color="green">On</Badge> : <Badge>Off</Badge>}
        >
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <Toggle
              checked={promo.enabled}
              onChange={togglePromo}
              disabled={saving === 'promo'}
              label="Show promotion on the home page"
              description="Visitors see it once per visit and can close it to continue to the website."
            />
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-[auto_1fr]">
            <div>
              <p className="mb-1.5 text-sm font-medium text-slate-700">Promotion image</p>
              <ImageUpload
                value={promo.imageUrl}
                onChange={(imageUrl) => setPromo({ ...promo, imageUrl, enabled: imageUrl ? promo.enabled : false })}
                square
                maxSize={1200}
                label="Upload square image"
                onError={error}
              />
            </div>

            <div className="space-y-4">
              <Field label="Title (optional)" hint="Shown under the image.">
                <input
                  value={promo.title ?? ''}
                  onChange={(e) => setPromo({ ...promo, title: e.target.value })}
                  placeholder="e.g. Launch offer: 10% off all spices"
                  className={inputClass}
                />
              </Field>
              <Field label="Link when clicked (optional)" hint="e.g. /products or a WhatsApp link.">
                <input
                  value={promo.linkUrl ?? ''}
                  onChange={(e) => setPromo({ ...promo, linkUrl: e.target.value })}
                  placeholder="/products?category=spices"
                  className={inputClass}
                />
              </Field>
              <Button onClick={() => void savePromotion()} disabled={!promoChanged || saving === 'promo'}>
                {saving === 'promo' ? 'Saving...' : 'Save promotion'}
              </Button>
              {promoChanged ? <p className="text-xs font-medium text-amber-600">You have unsaved changes.</p> : null}
            </div>
          </div>
        </Card>
      </div>

      <NoticeToast notice={notice} />
    </div>
  )
}
