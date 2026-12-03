import type { LucideIcon } from 'lucide-react'
import { BellDot, Inbox, MessageSquareQuote, Youtube } from 'lucide-react'
import { cn } from '../../lib/cn'
import type { DashboardData } from './Dashboard'
import { formatDate } from './shared'

function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  href,
  tone,
}: {
  label: string
  value: number
  detail?: string
  icon: LucideIcon
  href: string
  tone: string
}) {
  return (
    <a
      href={href}
      className="block rounded-wobblyMd border-[3px] border-pencil bg-white p-6 shadow-hard transition-transform hover:-translate-y-1"
    >
      <span className={cn('mb-3 flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed border-pencil', tone)}>
        <Icon aria-hidden className="h-6 w-6" />
      </span>
      <p className="text-lg opacity-70">{label}</p>
      <p className="font-heading text-5xl font-bold">{value}</p>
      {detail && <p className="mt-1 text-base opacity-60">{detail}</p>}
    </a>
  )
}

export default function Overview({ data, demo }: { data: DashboardData; demo: boolean }) {
  const newEnquiries = data.contacts.filter((c) => c.status === 'new')
  const publishedReviews = data.reviews.filter((r) => r.isPublished).length
  const publishedVideos = data.videos.filter((v) => v.isPublished).length

  return (
    <div className="space-y-10">
      <h1 className="text-4xl font-bold">Overview</h1>
      {demo && (
        <p className="rounded-wobblySm border-2 border-dashed border-pencil bg-postit p-4 text-lg">
          You are viewing the demo dashboard. All enquiries, reviews and videos here are sample data held in this browser
          tab only. Changes reset when you reload. On the live site this data comes from the MariaDB database.
        </p>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total enquiries" value={data.contacts.length} icon={Inbox} href="#/admin/enquiries" tone="bg-sky" />
        <StatCard label="New enquiries" value={newEnquiries.length} detail="awaiting a reply" icon={BellDot} href="#/admin/enquiries" tone="bg-marker text-white" />
        <StatCard label="Total reviews" value={data.reviews.length} detail={`${publishedReviews} published`} icon={MessageSquareQuote} href="#/admin/reviews" tone="bg-postit" />
        <StatCard label="Total videos" value={data.videos.length} detail={`${publishedVideos} published`} icon={Youtube} href="#/admin/videos" tone="bg-sky" />
      </div>

      <section className="rounded-wobblyMd border-[3px] border-pencil bg-white p-6 shadow-hard">
        <h2 className="mb-4 text-3xl font-bold">Latest new enquiries</h2>
        {newEnquiries.length === 0 ? (
          <p className="text-lg opacity-70">No new enquiries. Nice work!</p>
        ) : (
          <ul className="divide-y-2 divide-dashed divide-muted">
            {newEnquiries.slice(0, 5).map((c) => (
              <li key={c.id} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <span className="text-xl">
                  <strong>{c.fullName}</strong> <span className="opacity-70">· {c.serviceInterest}</span>
                </span>
                <span className="text-base opacity-60">{formatDate(c.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
        <a href="#/admin/enquiries" className="mt-4 inline-block text-lg underline hover:text-marker">
          View all enquiries
        </a>
      </section>

      <section className="rounded-wobblyMd border-2 border-dashed border-pencil p-6 text-lg">
        <h2 className="mb-2 text-2xl font-bold">Other website content</h2>
        <p>
          Services, case studies, team and contact details are maintained in <code className="font-mono text-base">src/config/site.ts</code> and
          published with the next website build.
        </p>
      </section>
    </div>
  )
}
