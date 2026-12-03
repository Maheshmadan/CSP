import { useCallback, useEffect, useRef, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ExternalLink, Inbox, LayoutDashboard, LogOut, MessageSquareQuote, Youtube } from 'lucide-react'
import { cn } from '../../lib/cn'
import { ApiError } from '../../services/api'
import { authService } from '../../services/authService'
import { contactService } from '../../services/contactService'
import { reviewService } from '../../services/reviewService'
import { videoService } from '../../services/videoService'
import type { AdminUser, ContactRequest, Review, Video } from '../../services/types'
import DemoBadge from '../ui/DemoBadge'
import EnquiriesPanel from './EnquiriesPanel'
import Overview from './Overview'
import ReviewsPanel from './ReviewsPanel'
import VideosPanel from './VideosPanel'

export type Section = 'overview' | 'enquiries' | 'reviews' | 'videos'

const tabs: { id: Section; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
  { id: 'reviews', label: 'Reviews', icon: MessageSquareQuote },
  { id: 'videos', label: 'Videos', icon: Youtube },
]

export interface DashboardData {
  contacts: ContactRequest[]
  reviews: Review[]
  videos: Video[]
}

export default function Dashboard({
  section,
  user,
  demo,
  onLoggedOut,
}: {
  section: string
  user: AdminUser
  demo: boolean
  onLoggedOut: (reason?: string) => void
}) {
  const active: Section = (tabs.find((t) => t.id === section)?.id ?? 'overview') as Section
  const [data, setData] = useState<DashboardData | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const onLoggedOutRef = useRef(onLoggedOut)
  onLoggedOutRef.current = onLoggedOut

  /** Any 401 from the API means the server session ended: go back to the login screen. */
  const handleError = useCallback((e: unknown): string => {
    if (e instanceof ApiError && e.status === 401) {
      onLoggedOutRef.current('Your session has expired. Please log in again.')
    }
    return e instanceof Error ? e.message : 'Something went wrong.'
  }, [])

  const load = useCallback(async () => {
    setLoadError(null)
    try {
      const [contacts, reviews, videos] = await Promise.all([
        contactService.list(),
        reviewService.listAll(),
        videoService.listAll(),
      ])
      setData({ contacts, reviews, videos })
    } catch (e) {
      setLoadError(handleError(e))
    }
  }, [handleError])

  useEffect(() => {
    void load()
  }, [load])

  async function logout() {
    try {
      await authService.logout()
    } catch {
      // The session is dropped locally either way.
    }
    onLoggedOut('You have been logged out.')
  }

  const update = <K extends keyof DashboardData>(key: K, rows: DashboardData[K]) =>
    setData((d) => (d ? { ...d, [key]: rows } : d))

  const newCount = data?.contacts.filter((c) => c.status === 'new').length ?? 0

  return (
    <div className="min-h-screen">
      <header className="border-b-2 border-dashed border-pencil bg-white/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div className="flex flex-wrap items-center gap-3">
            <a href="#/admin" className="text-3xl font-bold tracking-tight">
              CS <span className="text-marker">Production</span>
            </a>
            <span className="text-xl opacity-60">Admin</span>
            {demo && <DemoBadge>Demo mode: video edits stay in this browser</DemoBadge>}
          </div>
          <div className="flex flex-wrap items-center gap-4 text-lg">
            <span className="opacity-70">Signed in as {user.name}</span>
            <a href="#top" className="inline-flex items-center gap-1 hover:text-marker">
              View site <ExternalLink aria-hidden className="h-4 w-4" />
            </a>
            <button type="button" onClick={logout} className="inline-flex items-center gap-1 font-bold hover:text-marker">
              <LogOut aria-hidden className="h-5 w-5" /> Logout
            </button>
          </div>
        </div>
        <nav className="mx-auto max-w-6xl px-6" aria-label="Admin sections">
          <ul className="-mb-[2px] flex gap-1 overflow-x-auto">
            {tabs.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <a
                  href={`#/admin/${id}`}
                  aria-current={active === id ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-2 whitespace-nowrap rounded-t-wobblySm border-2 border-b-0 px-4 py-2 text-xl transition-colors',
                    active === id ? 'border-pencil bg-paper font-bold' : 'border-transparent hover:text-marker',
                  )}
                >
                  <Icon aria-hidden className="h-5 w-5" />
                  {label}
                  {id === 'enquiries' && newCount > 0 && (
                    <span className="rounded-full bg-marker px-2 text-base text-white" aria-label={`${newCount} new`}>
                      {newCount}
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {loadError && (
          <div className="mb-6 rounded-wobblySm border-2 border-marker bg-white p-4 text-lg" role="alert">
            <p className="font-bold text-marker">Could not load dashboard data: {loadError}</p>
            <button type="button" onClick={load} className="mt-2 underline">
              Try again
            </button>
          </div>
        )}
        {!data && !loadError && <p className="text-2xl opacity-70" role="status">Loading dashboard…</p>}

        {data && active === 'overview' && <Overview data={data} demo={demo} />}
        {data && active === 'enquiries' && (
          <EnquiriesPanel items={data.contacts} onChange={(rows) => update('contacts', rows)} onError={handleError} />
        )}
        {data && active === 'reviews' && (
          <ReviewsPanel items={data.reviews} onChange={(rows) => update('reviews', rows)} onError={handleError} />
        )}
        {data && active === 'videos' && (
          <VideosPanel items={data.videos} onChange={(rows) => update('videos', rows)} onError={handleError} />
        )}
      </main>
    </div>
  )
}
