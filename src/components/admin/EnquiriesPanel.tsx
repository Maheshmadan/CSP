import { useMemo, useState } from 'react'
import { Mail, Phone } from 'lucide-react'
import { cn } from '../../lib/cn'
import { contactService } from '../../services/contactService'
import type { ContactRequest, EnquiryStatus } from '../../services/types'
import { Select } from '../ui/Input'
import { PanelHeader, Toast, formatDate } from './shared'

const statusLabels: Record<EnquiryStatus, string> = { new: 'New', contacted: 'Contacted', closed: 'Closed' }
const statusTone: Record<EnquiryStatus, string> = {
  new: 'bg-marker text-white border-pencil',
  contacted: 'bg-sky text-pen border-pen',
  closed: 'bg-muted border-pencil/50',
}

type Filter = 'all' | EnquiryStatus

export default function EnquiriesPanel({
  items,
  onChange,
  onError,
}: {
  items: ContactRequest[]
  onChange: (rows: ContactRequest[]) => void
  onError: (e: unknown) => string
}) {
  const [filter, setFilter] = useState<Filter>('all')
  const [savingId, setSavingId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<number | null>(items.find((c) => c.status === 'new')?.id ?? null)

  const shown = useMemo(() => (filter === 'all' ? items : items.filter((c) => c.status === filter)), [items, filter])

  async function changeStatus(row: ContactRequest, status: EnquiryStatus) {
    if (savingId !== null) return
    setSavingId(row.id)
    setError(null)
    try {
      const updated = await contactService.updateStatus(row.id, status)
      onChange(items.map((c) => (c.id === row.id ? updated : c)))
    } catch (e) {
      setError(onError(e))
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div>
      <PanelHeader title="Contact Enquiries">
        <label className="flex items-center gap-3 text-xl">
          Show
          <Select value={filter} onChange={(e) => setFilter(e.target.value as Filter)} className="w-auto py-2">
            <option value="all">All ({items.length})</option>
            {(Object.keys(statusLabels) as EnquiryStatus[]).map((s) => (
              <option key={s} value={s}>
                {statusLabels[s]} ({items.filter((c) => c.status === s).length})
              </option>
            ))}
          </Select>
        </label>
      </PanelHeader>
      <Toast message={error} tone="error" />

      {shown.length === 0 ? (
        <p className="rounded-wobblyMd border-2 border-dashed border-pencil p-8 text-center text-xl opacity-70">
          No enquiries {filter !== 'all' && `with status "${statusLabels[filter]}"`} yet.
        </p>
      ) : (
        <ul className="space-y-4">
          {shown.map((c) => {
            const open = expanded === c.id
            return (
              <li key={c.id} className="rounded-wobblyMd border-[3px] border-pencil bg-white p-5 shadow-hard">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setExpanded(open ? null : c.id)}
                    aria-expanded={open}
                    aria-controls={`enquiry-${c.id}`}
                    className="text-left"
                  >
                    <span className="block text-2xl font-bold hover:text-marker">{c.fullName}</span>
                    <span className="block text-lg opacity-70">
                      {c.serviceInterest} · {formatDate(c.createdAt)}
                    </span>
                  </button>
                  <div className="flex items-center gap-3">
                    <span className={cn('rounded-wobblySm border-2 px-2 text-base', statusTone[c.status])}>{statusLabels[c.status]}</span>
                    <label className="sr-only" htmlFor={`status-${c.id}`}>
                      Change status for {c.fullName}
                    </label>
                    <Select
                      id={`status-${c.id}`}
                      value={c.status}
                      disabled={savingId !== null}
                      onChange={(e) => changeStatus(c, e.target.value as EnquiryStatus)}
                      className="w-auto py-1 text-lg"
                    >
                      {(Object.keys(statusLabels) as EnquiryStatus[]).map((s) => (
                        <option key={s} value={s}>
                          Mark {statusLabels[s].toLowerCase()}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                {open && (
                  <div id={`enquiry-${c.id}`} className="mt-4 space-y-3 border-t-2 border-dashed border-muted pt-4">
                    <p className="whitespace-pre-wrap text-xl">{c.message}</p>
                    <div className="flex flex-wrap gap-6 text-lg">
                      <a href={`mailto:${c.email}`} className="inline-flex items-center gap-2 underline hover:text-marker">
                        <Mail aria-hidden className="h-5 w-5" /> {c.email}
                      </a>
                      <a href={`tel:${c.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-2 underline hover:text-marker">
                        <Phone aria-hidden className="h-5 w-5" /> {c.phone}
                      </a>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
