import { isDemoMode } from '../config/environment'
import { normalizeMediaUrl } from '../lib/media'
import { apiRequest } from './api'
import { clone, demoDb, demoDelay, nextId, notFound, saveDemoVideos } from './demoStore'
import type { Video, VideoInput } from './types'

export interface VideoService {
  /** Published videos for the public website, in display order. */
  listPublished(): Promise<Video[]>
  /** All videos (admin). */
  listAll(): Promise<Video[]>
  create(input: VideoInput): Promise<Video>
  update(id: number, input: VideoInput): Promise<Video>
  remove(id: number): Promise<void>
}

const clean = (i: VideoInput): VideoInput => ({
  title: i.title.trim(),
  description: i.description.trim(),
  youtubeUrl: normalizeMediaUrl(i.youtubeUrl) ?? i.youtubeUrl.trim(),
  category: i.category.trim(),
  displayOrder: i.displayOrder,
  isPublished: i.isPublished,
})

const byOrder = (a: Video, b: Video) => a.displayOrder - b.displayOrder || a.id - b.id

const apiVideoService: VideoService = {
  async listPublished() {
    return (await apiRequest<{ items: Video[] }>('videos/list.php')).items
  },
  async listAll() {
    return (await apiRequest<{ items: Video[] }>('videos/list.php', { query: { scope: 'all' } })).items
  },
  create: (input) => apiRequest<Video>('videos/create.php', { method: 'POST', body: clean(input) }),
  update: (id, input) => apiRequest<Video>('videos/update.php', { method: 'POST', body: { id, ...clean(input) } }),
  async remove(id) {
    await apiRequest('videos/delete.php', { method: 'POST', body: { id } })
  },
}

const demoVideoService: VideoService = {
  async listPublished() {
    await demoDelay(200)
    return clone(demoDb().videos.filter((v) => v.isPublished).sort(byOrder))
  },
  async listAll() {
    await demoDelay()
    return clone([...demoDb().videos].sort(byOrder))
  },
  async create(input) {
    await demoDelay()
    const now = new Date().toISOString()
    const row: Video = { id: nextId(demoDb().videos), ...clean(input), createdAt: now, updatedAt: now }
    demoDb().videos.push(row)
    saveDemoVideos()
    return clone(row)
  },
  async update(id, input) {
    await demoDelay()
    const row = demoDb().videos.find((v) => v.id === id) ?? notFound()
    Object.assign(row, clean(input), { updatedAt: new Date().toISOString() })
    saveDemoVideos()
    return clone(row)
  },
  async remove(id) {
    await demoDelay()
    const idx = demoDb().videos.findIndex((v) => v.id === id)
    if (idx === -1) notFound()
    demoDb().videos.splice(idx, 1)
    saveDemoVideos()
  },
}

export const videoService: VideoService = isDemoMode ? demoVideoService : apiVideoService
