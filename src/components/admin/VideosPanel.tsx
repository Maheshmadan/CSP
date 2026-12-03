import { useRef, useState, type FormEvent } from 'react'
import { ExternalLink, Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { videoCategories } from '../../config/site'
import { hasErrors, validateVideo, type FieldErrors } from '../../lib/validation'
import { mediaPlatform } from '../../lib/media'
import { getYouTubeId, youTubeThumbnail } from '../../lib/youtube'
import { ApiError } from '../../services/api'
import { videoService } from '../../services/videoService'
import type { Video, VideoInput } from '../../services/types'
import Button from '../ui/Button'
import Input, { Field, Select, Textarea, describedBy } from '../ui/Input'
import Modal from '../ui/Modal'
import { ConfirmDelete, PanelHeader, StatusPill, Toast, Toggle } from './shared'

function VideoForm({
  initial,
  onCancel,
  onSave,
}: {
  initial: VideoInput
  onCancel: () => void
  onSave: (v: VideoInput) => Promise<void>
}) {
  const [v, setV] = useState(initial)
  const [errors, setErrors] = useState<FieldErrors<VideoInput>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const inFlight = useRef(false)
  const set = <K extends keyof VideoInput>(k: K, val: VideoInput[K]) => setV((p) => ({ ...p, [k]: val }))
  const previewId = getYouTubeId(v.youtubeUrl)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (inFlight.current) return
    const found = validateVideo(v)
    setErrors(found)
    if (hasErrors(found)) return
    inFlight.current = true
    setSaving(true)
    setFormError(null)
    try {
      await onSave(v)
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fields as FieldErrors<VideoInput>)
      setFormError(err instanceof Error ? err.message : 'Could not save the video.')
    } finally {
      inFlight.current = false
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field id="video-url" label="Video link" hint="Paste a YouTube link or an Instagram reel link. Nothing is uploaded here." error={errors.youtubeUrl}>
        <Input id="video-url" type="url" value={v.youtubeUrl} onChange={(e) => set('youtubeUrl', e.target.value)} invalid={!!errors.youtubeUrl} aria-describedby={describedBy('video-url', errors.youtubeUrl, 'hint')} placeholder="https://youtu.be/… or https://www.instagram.com/reel/…" maxLength={255} />
      </Field>
      {previewId && (
        <img src={youTubeThumbnail(previewId)} alt="Thumbnail preview of the linked video" className="aspect-video w-full max-w-xs rounded-wobblySm border-2 border-pencil object-cover" />
      )}
      <Field id="video-title" label="Title" error={errors.title}>
        <Input id="video-title" value={v.title} onChange={(e) => set('title', e.target.value)} invalid={!!errors.title} aria-describedby={describedBy('video-title', errors.title)} maxLength={150} />
      </Field>
      <Field id="video-category" label="Section" hint="This decides where the video appears on the website." error={errors.category}>
        <Select id="video-category" value={v.category} onChange={(e) => set('category', e.target.value)} invalid={!!errors.category} aria-describedby={describedBy('video-category', errors.category, 'hint')}>
          {videoCategories.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </Select>
      </Field>
      <Field id="video-description" label="Description" optional error={errors.description}>
        <Textarea id="video-description" value={v.description} onChange={(e) => set('description', e.target.value)} invalid={!!errors.description} aria-describedby={describedBy('video-description', errors.description)} rows={3} maxLength={1000} />
      </Field>
      <Field id="video-order" label="Display order" hint="Lower numbers appear first." error={errors.displayOrder}>
        <Input id="video-order" type="number" min={0} max={9999} step={1} value={Number.isNaN(v.displayOrder) ? '' : v.displayOrder} onChange={(e) => set('displayOrder', e.target.value === '' ? Number.NaN : Number(e.target.value))} invalid={!!errors.displayOrder} aria-describedby={describedBy('video-order', errors.displayOrder, 'hint')} className="max-w-[10rem]" />
      </Field>
      <Toggle id="video-published" checked={v.isPublished} onChange={(b) => set('isPublished', b)} label="Published on the website" />
      <Toast message={formError} tone="error" />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="accent" disabled={saving} aria-busy={saving}>
          {saving && <Loader2 aria-hidden className="h-5 w-5 animate-spin" />} Save video
        </Button>
        <Button onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

export default function VideosPanel({
  items,
  onChange,
  onError,
}: {
  items: Video[]
  onChange: (rows: Video[]) => void
  onError: (e: unknown) => string
}) {
  const [editing, setEditing] = useState<Video | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Video | null>(null)
  const [message, setMessage] = useState<{ text: string; tone: 'ok' | 'error' } | null>(null)

  const sorted = [...items].sort((a, b) => a.displayOrder - b.displayOrder || a.id - b.id)
  const nextOrder = items.reduce((m, v) => Math.max(m, v.displayOrder), 0) + 1

  async function save(v: VideoInput) {
    try {
      if (editing === 'new') {
        const created = await videoService.create(v)
        onChange([...items, created])
        setMessage({ text: `"${created.title}" added.`, tone: 'ok' })
      } else if (editing) {
        const updated = await videoService.update(editing.id, v)
        onChange(items.map((x) => (x.id === updated.id ? updated : x)))
        setMessage({ text: `"${updated.title}" updated.`, tone: 'ok' })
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
      await videoService.remove(deleting.id)
      onChange(items.filter((x) => x.id !== deleting.id))
      setMessage({ text: `"${deleting.title}" removed.`, tone: 'ok' })
    } catch (e) {
      setMessage({ text: onError(e), tone: 'error' })
    }
    setDeleting(null)
  }

  return (
    <div>
      <PanelHeader title="Videos">
        <Button variant="accent" onClick={() => setEditing('new')}>
          <Plus aria-hidden className="h-5 w-5" /> Add video
        </Button>
      </PanelHeader>
      <Toast message={message?.text ?? null} tone={message?.tone} />

      {sorted.length === 0 ? (
        <p className="rounded-wobblyMd border-2 border-dashed border-pencil p-8 text-center text-xl opacity-70">No videos yet.</p>
      ) : (
        <ul className="space-y-4">
          {sorted.map((v) => {
            const id = getYouTubeId(v.youtubeUrl)
            const platform = mediaPlatform(v.youtubeUrl)
            return (
              <li key={v.id} className="flex flex-col gap-4 rounded-wobblyMd border-[3px] border-pencil bg-white p-4 shadow-hard sm:flex-row sm:items-center">
                {id && <img src={youTubeThumbnail(id)} alt="" loading="lazy" className="aspect-video w-full rounded-wobblySm border-2 border-pencil object-cover sm:w-48" />}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border-2 border-pencil px-2 text-base" title="Display order">#{v.displayOrder}</span>
                    <span className="rounded-full border-2 border-pencil bg-postit px-2 text-base">{v.category}</span>
                    <span className="rounded-full border-2 border-pencil px-2 text-base">{platform === 'instagram' ? 'Instagram' : 'YouTube'}</span>
                    <StatusPill on={v.isPublished} onLabel="Published" offLabel="Hidden" />
                  </div>
                  <p className="mt-1 text-2xl font-bold">{v.title}</p>
                  {v.description && <p className="text-lg opacity-70">{v.description}</p>}
                  <a href={v.youtubeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 break-all text-base underline hover:text-marker">
                    {v.youtubeUrl} <ExternalLink aria-hidden className="h-4 w-4 shrink-0" />
                  </a>
                </div>
                <div className="flex gap-3 sm:flex-col">
                  <Button size="sm" variant="secondary" onClick={() => setEditing(v)} aria-label={`Edit ${v.title}`}>
                    <Pencil aria-hidden className="h-4 w-4" /> Edit
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setDeleting(v)} aria-label={`Delete ${v.title}`}>
                    <Trash2 aria-hidden className="h-4 w-4" /> Delete
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === 'new' ? 'Add video' : 'Edit video'} className="max-w-2xl">
        {editing !== null && (
          <VideoForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={
              editing === 'new'
                ? { title: '', description: '', youtubeUrl: '', category: videoCategories[0], displayOrder: nextOrder, isPublished: true }
                : editing
            }
            onCancel={() => setEditing(null)}
            onSave={save}
          />
        )}
      </Modal>

      <ConfirmDelete
        open={deleting !== null}
        itemLabel={deleting ? `"${deleting.title}"` : ''}
        onCancel={() => setDeleting(null)}
        onConfirm={remove}
      />
    </div>
  )
}
