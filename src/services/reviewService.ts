import { isDemoMode } from '../config/environment'
import { apiRequest } from './api'
import { clone, demoDb, demoDelay, nextId, notFound } from './demoStore'
import type { Review, ReviewInput } from './types'

export interface ReviewService {
  /** Published reviews for the public website. */
  listPublished(): Promise<Review[]>
  /** All reviews (admin). */
  listAll(): Promise<Review[]>
  create(input: ReviewInput): Promise<Review>
  update(id: number, input: ReviewInput): Promise<Review>
  remove(id: number): Promise<void>
}

const clean = (i: ReviewInput): ReviewInput => ({
  customerName: i.customerName.trim(),
  customerTitle: i.customerTitle.trim(),
  reviewText: i.reviewText.trim(),
  rating: i.rating,
  profileImage: i.profileImage.trim(),
  isPublished: i.isPublished,
})

const newestFirst = (a: Review, b: Review) => b.createdAt.localeCompare(a.createdAt)

const apiReviewService: ReviewService = {
  async listPublished() {
    return (await apiRequest<{ items: Review[] }>('reviews/list.php')).items
  },
  async listAll() {
    return (await apiRequest<{ items: Review[] }>('reviews/list.php', { query: { scope: 'all' } })).items
  },
  create: (input) => apiRequest<Review>('reviews/create.php', { method: 'POST', body: clean(input) }),
  update: (id, input) => apiRequest<Review>('reviews/update.php', { method: 'POST', body: { id, ...clean(input) } }),
  async remove(id) {
    await apiRequest('reviews/delete.php', { method: 'POST', body: { id } })
  },
}

const demoReviewService: ReviewService = {
  async listPublished() {
    await demoDelay(200)
    return clone(demoDb().reviews.filter((r) => r.isPublished).sort(newestFirst))
  },
  async listAll() {
    await demoDelay()
    return clone([...demoDb().reviews].sort(newestFirst))
  },
  async create(input) {
    await demoDelay()
    const now = new Date().toISOString()
    const row: Review = { id: nextId(demoDb().reviews), ...clean(input), createdAt: now, updatedAt: now }
    demoDb().reviews.push(row)
    return clone(row)
  },
  async update(id, input) {
    await demoDelay()
    const row = demoDb().reviews.find((r) => r.id === id) ?? notFound()
    Object.assign(row, clean(input), { updatedAt: new Date().toISOString() })
    return clone(row)
  },
  async remove(id) {
    await demoDelay()
    const idx = demoDb().reviews.findIndex((r) => r.id === id)
    if (idx === -1) notFound()
    demoDb().reviews.splice(idx, 1)
  },
}

export const reviewService: ReviewService = isDemoMode ? demoReviewService : apiReviewService
