import { useRef, useState, type FormEvent } from 'react'
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { hasErrors, validateReview, type FieldErrors } from '../../lib/validation'
import { ApiError } from '../../services/api'
import { reviewService } from '../../services/reviewService'
import type { Review, ReviewInput } from '../../services/types'
import Button from '../ui/Button'
import Input, { Field, Textarea, describedBy } from '../ui/Input'
import Modal from '../ui/Modal'
import Stars, { StarInput } from '../ui/Stars'
import { ConfirmDelete, PanelHeader, StatusPill, Toast, Toggle, formatDate } from './shared'

const blank: ReviewInput = { customerName: '', customerTitle: '', reviewText: '', rating: 5, profileImage: '', isPublished: true }

function ReviewForm({
  initial,
  onCancel,
  onSave,
}: {
  initial: ReviewInput
  onCancel: () => void
  onSave: (v: ReviewInput) => Promise<void>
}) {
  const [v, setV] = useState(initial)
  const [errors, setErrors] = useState<FieldErrors<ReviewInput>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const inFlight = useRef(false)
  const set = <K extends keyof ReviewInput>(k: K, val: ReviewInput[K]) => setV((p) => ({ ...p, [k]: val }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (inFlight.current) return
    const found = validateReview(v)
    setErrors(found)
    if (hasErrors(found)) return
    inFlight.current = true
    setSaving(true)
    setFormError(null)
    try {
      await onSave(v)
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fields as FieldErrors<ReviewInput>)
      setFormError(err instanceof Error ? err.message : 'Could not save the review.')
    } finally {
      inFlight.current = false
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field id="review-name" label="Customer name" error={errors.customerName}>
        <Input id="review-name" value={v.customerName} onChange={(e) => set('customerName', e.target.value)} invalid={!!errors.customerName} aria-describedby={describedBy('review-name', errors.customerName)} maxLength={120} />
      </Field>
      <Field id="review-title" label="Role / company" optional error={errors.customerTitle}>
        <Input id="review-title" value={v.customerTitle} onChange={(e) => set('customerTitle', e.target.value)} placeholder="CEO, Urban Trend" maxLength={150} aria-describedby={describedBy('review-title', errors.customerTitle)} />
      </Field>
      <Field id="review-text" label="Review" error={errors.reviewText}>
        <Textarea id="review-text" value={v.reviewText} onChange={(e) => set('reviewText', e.target.value)} invalid={!!errors.reviewText} aria-describedby={describedBy('review-text', errors.reviewText)} rows={4} maxLength={2000} />
      </Field>
      <div className="space-y-1">
        <p id="review-rating-label" className="text-xl">
          Rating <span className="text-marker" aria-hidden>*</span>
        </p>
        <StarInput id="review-rating" value={v.rating} onChange={(n) => set('rating', n)} />
        {errors.rating && <p className="text-base font-bold text-marker" role="alert">{errors.rating}</p>}
      </div>
      <Field id="review-image" label="Profile image URL" optional hint="An https:// link to a square photo. Leave empty to show initials." error={errors.profileImage}>
        <Input id="review-image" type="url" value={v.profileImage} onChange={(e) => set('profileImage', e.target.value)} invalid={!!errors.profileImage} aria-describedby={describedBy('review-image', errors.profileImage, 'hint')} placeholder="https://…" maxLength={500} />
      </Field>
      <Toggle id="review-published" checked={v.isPublished} onChange={(b) => set('isPublished', b)} label="Published on the website" />
      <Toast message={formError} tone="error" />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="accent" disabled={saving} aria-busy={saving}>
          {saving && <Loader2 aria-hidden className="h-5 w-5 animate-spin" />} Save review
        </Button>
        <Button onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

export default function ReviewsPanel({
  items,
  onChange,
  onError,
}: {
  items: Review[]
  onChange: (rows: Review[]) => void
  onError: (e: unknown) => string
}) {
  const [editing, setEditing] = useState<Review | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Review | null>(null)
  const [message, setMessage] = useState<{ text: string; tone: 'ok' | 'error' } | null>(null)

  async function save(v: ReviewInput) {
    try {
      if (editing === 'new') {
        const created = await reviewService.create(v)
        onChange([created, ...items])
        setMessage({ text: `Review from ${created.customerName} added.`, tone: 'ok' })
      } else if (editing) {
        const updated = await reviewService.update(editing.id, v)
        onChange(items.map((r) => (r.id === updated.id ? updated : r)))
        setMessage({ text: `Review from ${updated.customerName} updated.`, tone: 'ok' })
      }
      setEditing(null)
    } catch (e) {
      onError(e)
      throw e
    }
  }

  async function remove() {
    if (!deleting) return
    try {
      await reviewService.remove(deleting.id)
      onChange(items.filter((r) => r.id !== deleting.id))
      setMessage({ text: `Review from ${deleting.customerName} deleted.`, tone: 'ok' })
    } catch (e) {
      setMessage({ text: onError(e), tone: 'error' })
    }
    setDeleting(null)
  }

  return (
    <div>
      <PanelHeader title="Customer Reviews">
        <Button variant="accent" onClick={() => setEditing('new')}>
          <Plus aria-hidden className="h-5 w-5" /> Add review
        </Button>
      </PanelHeader>
      <Toast message={message?.text ?? null} tone={message?.tone} />

      {items.length === 0 ? (
        <p className="rounded-wobblyMd border-2 border-dashed border-pencil p-8 text-center text-xl opacity-70">No reviews yet.</p>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2">
          {items.map((r) => (
            <li key={r.id} className="flex flex-col rounded-wobblyMd border-[3px] border-pencil bg-white p-5 shadow-hard">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <Stars rating={r.rating} />
                <StatusPill on={r.isPublished} onLabel="Published" offLabel="Hidden" />
              </div>
              <p className="mb-3 flex-1 text-lg italic">&ldquo;{r.reviewText}&rdquo;</p>
              <p className="text-xl font-bold">{r.customerName}</p>
              {r.customerTitle && <p className="text-base opacity-70">{r.customerTitle}</p>}
              <p className="mt-1 text-sm opacity-50">Added {formatDate(r.createdAt)}</p>
              <div className="mt-4 flex gap-3">
                <Button size="sm" variant="secondary" onClick={() => setEditing(r)} aria-label={`Edit review from ${r.customerName}`}>
                  <Pencil aria-hidden className="h-4 w-4" /> Edit
                </Button>
                <Button size="sm" variant="danger" onClick={() => setDeleting(r)} aria-label={`Delete review from ${r.customerName}`}>
                  <Trash2 aria-hidden className="h-4 w-4" /> Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === 'new' ? 'Add review' : 'Edit review'} className="max-w-2xl">
        {editing !== null && (
          <ReviewForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? blank : editing}
            onCancel={() => setEditing(null)}
            onSave={save}
          />
        )}
      </Modal>

      <ConfirmDelete
        open={deleting !== null}
        itemLabel={deleting ? `The review from ${deleting.customerName}` : ''}
        onCancel={() => setDeleting(null)}
        onConfirm={remove}
      />
    </div>
  )
}
