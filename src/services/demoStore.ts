/**
 * In-memory store for DEMO MODE. Changes last until the page is reloaded and
 * never leave the visitor's browser. Nothing is persisted (no localStorage),
 * so the demo cannot be mistaken for a real database.
 *
 * Created lazily (no work at import time), so production builds can drop the
 * sample data completely.
 */
import { demoContacts, demoReviews, demoVideos } from '../data/demo'
import type { ContactRequest, Review, Video } from './types'

export const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v))

interface DemoDb {
  contacts: ContactRequest[]
  reviews: Review[]
  videos: Video[]
}

let db: DemoDb | null = null

export function demoDb(): DemoDb {
  if (!db) db = { contacts: clone(demoContacts), reviews: clone(demoReviews), videos: clone(demoVideos) }
  return db
}

export const nextId = (rows: { id: number }[]) => rows.reduce((m, r) => Math.max(m, r.id), 0) + 1

/** Small artificial delay so loading and "saving…" states can be demonstrated. */
export const demoDelay = (ms = 350) => new Promise((r) => setTimeout(r, ms))

export function notFound(): never {
  throw new Error('That item no longer exists. Reload the list and try again.')
}
