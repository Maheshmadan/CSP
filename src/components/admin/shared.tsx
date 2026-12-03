import { useRef, useState, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/cn'
import Button from '../ui/Button'
import Modal from '../ui/Modal'

export const formatDate = (iso: string) => {
  const d = new Date(iso.includes('T') ? iso : iso.replace(' ', 'T'))
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function PanelHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-4xl font-bold">{title}</h1>
      {children}
    </div>
  )
}

export function StatusPill({ on, onLabel, offLabel }: { on: boolean; onLabel: string; offLabel: string }) {
  return (
    <span
      className={cn(
        'inline-block rounded-wobblySm border-2 px-2 text-base',
        on ? 'border-pen bg-sky text-pen' : 'border-dashed border-pencil/50 opacity-70',
      )}
    >
      {on ? onLabel : offLabel}
    </span>
  )
}

export function Toast({ message, tone = 'ok' }: { message: string | null; tone?: 'ok' | 'error' }) {
  if (!message) return null
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'mb-6 rounded-wobblySm border-2 p-3 text-lg font-bold',
        tone === 'error' ? 'border-marker text-marker' : 'border-pen text-pen',
      )}
    >
      {message}
    </p>
  )
}

/** Delete confirmation with a busy state; prevents double submission. */
export function ConfirmDelete({
  open,
  itemLabel,
  onCancel,
  onConfirm,
}: {
  open: boolean
  itemLabel: string
  onCancel: () => void
  onConfirm: () => Promise<void>
}) {
  const [busy, setBusy] = useState(false)
  const inFlight = useRef(false)
  return (
    <Modal open={open} onClose={() => !busy && onCancel()} title="Delete this item?" className="max-w-md">
      <p className="mb-6 text-xl">
        <strong>{itemLabel}</strong> will be permanently deleted. This cannot be undone.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button
          variant="accent"
          disabled={busy}
          onClick={async () => {
            if (inFlight.current) return
            inFlight.current = true
            setBusy(true)
            try {
              await onConfirm()
            } finally {
              inFlight.current = false
              setBusy(false)
            }
          }}
        >
          {busy && <Loader2 aria-hidden className="h-5 w-5 animate-spin" />} Delete
        </Button>
        <Button onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
      </div>
    </Modal>
  )
}

export function Toggle({ id, checked, onChange, label }: { id: string; checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-3 text-xl">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-6 w-6 accent-pen" />
      {label}
    </label>
  )
}
