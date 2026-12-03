import { useState } from 'react'
import { Play } from 'lucide-react'
import { isDemoMode } from '../../config/environment'
import { useAsync } from '../../lib/useAsync'
import { cn } from '../../lib/cn'
import { getYouTubeId, youTubeEmbedUrl, youTubeThumbnail } from '../../lib/youtube'
import { videoService } from '../../services/videoService'
import type { Video } from '../../services/types'
import DemoBadge from '../ui/DemoBadge'

const rotations = ['rotate-1', '-rotate-1', 'rotate-2', '-rotate-2']

/** Thumbnail first; the YouTube player only loads when clicked (faster page, fewer third-party requests). */
function VideoEmbed({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false)
  const id = getYouTubeId(video.youtubeUrl)
  if (!id) return null

  return (
    <div className="relative aspect-video overflow-hidden rounded-wobblySm border-2 border-pencil bg-pencil">
      {playing ? (
        <iframe
          src={youTubeEmbedUrl(id)}
          title={video.title}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 h-full w-full"
          aria-label={`Play video: ${video.title}`}
        >
          <img
            src={youTubeThumbnail(id)}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
          />
          <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-wobbly border-[3px] border-pencil bg-marker text-white shadow-hard transition-transform group-hover:scale-110">
            <Play aria-hidden className="ml-1 h-7 w-7 fill-white" />
          </span>
        </button>
      )}
    </div>
  )
}

export default function Videos() {
  const { data: videos, loading, error } = useAsync(() => videoService.listPublished(), [])

  // In production, hide the section if the API fails or there is nothing to show.
  if (!isDemoMode && !loading && (error || !videos?.length)) return null

  return (
    <section id="videos" className="border-t-2 border-dashed border-pencil bg-white/40 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-16 text-center">
          <h2 className="mb-4 text-5xl font-bold md:text-6xl">Watch Our Work</h2>
          <p className="wavy-underline inline-block px-4 text-2xl">Fresh from the edit suite.</p>
          {isDemoMode && (
            <p className="mt-6">
              <DemoBadge>Demo: sample videos (Blender open movies) standing in for our own work</DemoBadge>
            </p>
          )}
        </div>

        {loading && <p className="text-center text-2xl opacity-70" role="status">Loading videos…</p>}
        {error && isDemoMode && <p className="text-center text-xl text-marker">Videos could not be loaded.</p>}

        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {videos?.map((v, i) => (
            <article
              key={v.id}
              className={cn(
                'rounded-wobblyMd border-[3px] border-pencil bg-white p-4 shadow-hard transition-transform hover:rotate-0',
                rotations[i % rotations.length],
              )}
            >
              <VideoEmbed video={v} />
              <h3 className="mt-4 text-2xl font-bold">{v.title}</h3>
              {v.description && <p className="mt-1 text-lg opacity-80">{v.description}</p>}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
