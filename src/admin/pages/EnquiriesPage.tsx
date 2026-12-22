import { useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../../../convex/_generated/api'
import type { Id } from '../../../convex/_generated/dataModel'
import { errorMessage, isUnauthorized, useAdminSession } from '../session'
import { IconButton } from '../editors'
import { EmptyState, LoadingBlock, NoticeToast, PageHeader, icons, inputClass, useNotice } from '../ui'
import { StatusBadge, formatDate } from './OverviewPage'

type Status = 'new' | 'contacted' | 'closed'

const filters: { label: string; value?: Status }[] = [
  { label: 'All' },
  { label: 'New', value: 'new' },
  { label: 'Contacted', value: 'contacted' },
  { label: 'Closed', value: 'closed' }
]

export default function EnquiriesPage() {
  const { token, logout } = useAdminSession()
  const [status, setStatus] = useState<Status | undefined>(undefined)
  const enquiries = useQuery(api.enquiries.adminList, status ? { token, status } : { token })
  const updateStatus = useMutation(api.enquiries.setStatus)
  const remove = useMutation(api.enquiries.remove)
  const { notice, success, error } = useNotice()

  const run = async (action: () => Promise<unknown>, message: string) => {
    try {
      await action()
      success(message)
    } catch (e) {
      if (isUnauthorized(e)) logout()
      else error(errorMessage(e))
    }
  }

  const confirmDelete = (id: Id<'enquiries'>, name: string) => {
    if (window.confirm(`Delete the enquiry from ${name}? This cannot be undone.`)) {
      void run(() => remove({ token, id }), 'Enquiry deleted.')
    }
  }

  return (
    <div>
      <PageHeader title="Enquiries" description="Shop orders (cash on delivery) and messages from the enquiry form. Newest first." />

      <div className="mb-4 flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1 sm:inline-flex">
        {filters.map((filter) => (
          <button
            key={filter.label}
            type="button"
            onClick={() => setStatus(filter.value)}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
              status === filter.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {!enquiries ? (
        <LoadingBlock />
      ) : enquiries.length === 0 ? (
        <EmptyState title="No enquiries here" description={status ? 'Try another filter.' : 'Enquiries from the website will appear here.'} />
      ) : (
        <div className="space-y-3">
          {enquiries.map((enquiry) => (
            <article key={enquiry._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-slate-900">{enquiry.name}</h2>
                    <StatusBadge status={enquiry.status} />
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">{enquiry.type}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatDate(enquiry._creationTime)} · Ref {enquiry._id}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={enquiry.status}
                    onChange={(e) =>
                      void run(() => updateStatus({ token, id: enquiry._id, status: e.target.value as Status }), 'Status updated.')
                    }
                    aria-label="Status"
                    className={`${inputClass} w-auto py-1.5`}
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="closed">Closed</option>
                  </select>
                  <IconButton label="Delete enquiry" path={icons.trash} onClick={() => confirmDelete(enquiry._id, enquiry.name)} danger />
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">{enquiry.message}</p>

              <div className="mt-4 flex flex-wrap gap-2 text-sm">
                {enquiry.email ? (
                  <>
                    <a
                      href={`mailto:${enquiry.email}?subject=${encodeURIComponent(`Re: Your ${enquiry.type} enquiry - Nestraa`)}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-forest-900 px-3 py-1.5 font-semibold text-white hover:bg-forest-800"
                    >
                      Reply by email
                    </a>
                    <span className="inline-flex items-center rounded-lg border border-slate-200 px-3 py-1.5 text-slate-600">{enquiry.email}</span>
                  </>
                ) : null}
                {enquiry.phone ? (
                  <a href={`tel:${enquiry.phone.replace(/\s/g, '')}`} className="inline-flex items-center rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50">
                    Call {enquiry.phone}
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}

      <NoticeToast notice={notice} />
    </div>
  )
}
