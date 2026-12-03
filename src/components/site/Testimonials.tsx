import { useState } from 'react'
import { Quote } from 'lucide-react'
import { isDemoMode } from '../../config/environment'
import { cn } from '../../lib/cn'
import { useAsync } from '../../lib/useAsync'
import { reviewService } from '../../services/reviewService'
import type { Review } from '../../services/types'
import DemoBadge from '../ui/DemoBadge'
import Stars from '../ui/Stars'

const rotations = ['rotate-1', '-rotate-1', 'rotate-2']
const quoteColors = ['text-marker', 'text-pen']

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')

function Avatar({ review }: { review: Review }) {
  const [broken, setBroken] = useState(false)
  if (review.profileImage && !broken) {
    return (
      <img
        src={review.profileImage}
        alt=""
        loading="lazy"
        onError={() => setBroken(true)}
        className="h-12 w-12 shrink-0 rounded-wobbly border-2 border-pencil object-cover"
      />
    )
  }
  return (
    <span
      aria-hidden
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-wobbly bg-muted font-heading text-lg font-bold"
    >
      {initials(review.customerName)}
    </span>
  )
}

export default function Testimonials() {
  const { data: reviews, loading, error } = useAsync(() => reviewService.listPublished(), [])

  if (!isDemoMode && !loading && (error || !reviews?.length)) return null

  return (
    <section id="feedback" className="border-t-2 border-dashed border-pencil bg-white/40 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-16 text-center">
          <h2 className="mb-4 text-5xl font-bold md:text-6xl">What Our Clients Say</h2>
          <p className="text-2xl">Don&apos;t take our word for it—listen to our creative partners.</p>
          {isDemoMode && (
            <p className="mt-6">
              <DemoBadge>Demo: sample reviews for illustration, not real customers</DemoBadge>
            </p>
          )}
        </div>

        {loading && <p className="text-center text-2xl opacity-70" role="status">Loading reviews…</p>}
        {error && isDemoMode && <p className="text-center text-xl text-marker">Reviews could not be loaded.</p>}

        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">
          {reviews?.map((r, i) => (
            <figure
              key={r.id}
              className={cn(
                'relative rounded-wobblyMd border-[3px] border-pencil bg-white p-8 shadow-hard',
                rotations[i % rotations.length],
              )}
            >
              <div className="mb-4 flex items-center justify-between gap-4">
                <Quote aria-hidden className={cn('h-10 w-10', quoteColors[i % 2])} strokeWidth={2} />
                <Stars rating={r.rating} />
              </div>
              <blockquote className="mb-6 text-xl italic">&ldquo;{r.reviewText}&rdquo;</blockquote>
              <figcaption className="flex items-center gap-4">
                <Avatar review={r} />
                <div>
                  <p className="font-heading text-xl font-bold">{r.customerName}</p>
                  {r.customerTitle && <p className="text-sm opacity-60">{r.customerTitle}</p>}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
