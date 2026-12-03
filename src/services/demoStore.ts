/**
 * In-memory store for DEMO MODE. Enquiry and review changes last until the page
 * is reloaded and never leave the visitor's browser.
 *
 * Created lazily (no work at import time), so production builds can drop the
 * sample data completely.
 *
 * Video edits are the exception: they are kept in localStorage so add, edit,
 * and delete in the demo admin still change the public page after a reload.
 * Enquiries and reviews reset when the page is reloaded.
 */
import { demoContacts, demoReviews, demoVideos } from '../data/demo'
import type { ContactRequest, Review, Video } from './types'

export const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v))

interface DemoDb {
  contacts: ContactRequest[]
  reviews: Review[]
  videos: Video[]
}

const VIDEO_STORE_KEY = 'csp.demo.videos'

function storedVideos(): Video[] {
  try {
    const raw = localStorage.getItem(VIDEO_STORE_KEY)
    if (!raw) return clone(demoVideos)
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return clone(demoVideos)
    const usable = parsed.every(
      (row) =>
        row &&
        typeof row === 'object' &&
        typeof (row as Video).id === 'number' &&
        typeof (row as Video).title === 'string' &&
        typeof (row as Video).youtubeUrl === 'string' &&
        typeof (row as Video).category === 'string',
    )
    return usable ? (parsed as Video[]) : clone(demoVideos)
  } catch {
    return clone(demoVideos)
  }
}

let db: DemoDb | null = null

export function demoDb(): DemoDb {
  if (!db) db = { contacts: clone(demoContacts), reviews: clone(demoReviews), videos: storedVideos() }
  return db
}

/** Remembers the current demo video list in this browser. */
export function saveDemoVideos() {
  localStorage.setItem(VIDEO_STORE_KEY, JSON.stringify(demoDb().videos))
}

export const nextId = (rows: { id: number }[]) => rows.reduce((m, r) => Math.max(m, r.id), 0) + 1

/** Small artificial delay so loading and "saving…" states can be demonstrated. */
export const demoDelay = (ms = 350) => new Promise((r) => setTimeout(r, ms))

export function notFound(): never {
  throw new Error('That item no longer exists. Reload the list and try again.')
}
