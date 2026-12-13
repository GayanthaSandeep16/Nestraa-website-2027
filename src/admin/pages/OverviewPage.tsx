import { useQuery } from 'convex/react'
import { api } from '../../../convex/_generated/api'
import { useAdminSession } from '../session'
import { Badge, Button, Card, Icon, LoadingBlock, PageHeader, icons } from '../ui'
import type { AdminSection } from '../AdminApp'

interface OverviewPageProps {
  onNavigate: (section: AdminSection) => void
  onAddProduct: () => void
}

export default function OverviewPage({ onNavigate, onAddProduct }: OverviewPageProps) {
  const { token } = useAdminSession()
  const data = useQuery(api.dashboard.overview, { token })

  if (!data) return <LoadingBlock />

  const stats = [
    {
      label: 'Products on website',
      value: data.products.published,
      note: data.products.hidden ? `${data.products.hidden} hidden` : 'All visible',
      icon: icons.products,
      section: 'products' as const
    },
    {
      label: 'New enquiries',
      value: data.enquiries.new,
      note: data.enquiries.new ? 'Waiting for a reply' : 'All caught up',
      icon: icons.enquiries,
      section: 'enquiries' as const,
      highlight: data.enquiries.new > 0
    },
    {
      label: 'Total enquiries',
      value: `${data.enquiries.total}${data.enquiries.capped ? '+' : ''}`,
      note: 'All time',
      icon: icons.enquiries,
      section: 'enquiries' as const
    },
    {
      label: 'Live bar messages',
      value: data.liveItemCount,
      note: 'Scrolling on the home page',
      icon: icons.home,
      section: 'home' as const
    }
  ]

  return (
    <div>
      <PageHeader
        title="Overview"
        description="A quick look at your website."
        actions={
          <>
            <Button variant="secondary" onClick={() => window.open('/', '_blank')}>
              <Icon path={icons.external} className="h-4 w-4" /> Open website
            </Button>
            <Button variant="gold" onClick={onAddProduct}>
              <Icon path={icons.plus} className="h-4 w-4" /> Add product
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={() => onNavigate(stat.section)}
            className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
              stat.highlight ? 'border-amber-300 ring-4 ring-amber-100' : 'border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <span className="rounded-xl bg-forest-900/5 p-2 text-forest-800">
                <Icon path={stat.icon} className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">{stat.value}</p>
            <p className="mt-1 text-xs text-slate-500">{stat.note}</p>
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card
          title="Latest enquiries"
          description="The 5 most recent messages from the website."
          actions={
            <Button variant="secondary" size="sm" onClick={() => onNavigate('enquiries')}>
              View all
            </Button>
          }
        >
          {data.recentEnquiries.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No enquiries yet.</p>
          ) : (
            <ul className="-my-3 divide-y divide-slate-100">
              {data.recentEnquiries.map((enquiry) => (
                <li key={enquiry._id} className="flex items-start justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {enquiry.name} <span className="font-normal text-slate-500">· {enquiry.type}</span>
                    </p>
                    <p className="mt-0.5 truncate text-sm text-slate-500">{enquiry.message}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <StatusBadge status={enquiry.status} />
                    <span className="text-xs text-slate-400">{formatDate(enquiry._creationTime)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Startup promotion">
            <div className="flex items-center gap-4">
              {data.promo.imageUrl ? (
                <img src={data.promo.imageUrl} alt="" className="h-20 w-20 rounded-xl border border-slate-200 object-cover" />
              ) : (
                <span className="flex h-20 w-20 items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-400">No image</span>
              )}
              <div>
                {data.promo.enabled ? <Badge color="green">Showing on home page</Badge> : <Badge>Turned off</Badge>}
                <p className="mt-2 text-sm text-slate-500">{data.promo.title || 'Popup shown when visitors arrive.'}</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" className="mt-4" onClick={() => onNavigate('home')}>
              Manage promotion
            </Button>
          </Card>

          <Card title="Quick actions">
            <div className="grid gap-2">
              <QuickAction label="Edit live bar messages" onClick={() => onNavigate('home')} />
              <QuickAction label="Add a new product" onClick={onAddProduct} />
              <QuickAction label="Reply to enquiries" onClick={() => onNavigate('enquiries')} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

function QuickAction({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:border-forest-600/30 hover:bg-slate-50"
    >
      {label}
      <span className="text-slate-400">→</span>
    </button>
  )
}

export function StatusBadge({ status }: { status: 'new' | 'contacted' | 'closed' }) {
  if (status === 'new') return <Badge color="gold">New</Badge>
  if (status === 'contacted') return <Badge color="blue">Contacted</Badge>
  return <Badge color="slate">Closed</Badge>
}

export function formatDate(time: number) {
  return new Date(time).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
}
