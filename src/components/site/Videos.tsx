import { useState } from 'react'
import { Play } from 'lucide-react'
import { videoCategories } from '../../config/site'
import { isDemoMode } from '../../config/environment'
import { useAsync } from '../../lib/useAsync'
import { cn } from '../../lib/cn'
import { instagramReelCode, mediaPlatform } from '../../lib/media'
import { getYouTubeId, youTubeEmbedUrl, youTubeThumbnail } from '../../lib/youtube'
import { videoService } from '../../services/videoService'
import type { Video } from '../../services/types'

const rotations = ['rotate-1', '-rotate-1', 'rotate-2', '-rotate-2']

/** Thumbnail first; the YouTube player only loads when clicked. */
function YouTubeCard({ video }: { video: Video }) {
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

/** Vertical Instagram reel, shown immediately so the preview is visible without an extra click. */
function InstagramCard({ video }: { video: Video }) {
  const code = instagramReelCode(video.youtubeUrl)
  if (!code) return null

  return (
    <div className="mx-auto w-full max-w-[320px] overflow-hidden rounded-wobblySm border-2 border-pencil bg-white">
      <iframe
        src={`https://www.instagram.com/reel/${code}/embed`}
        title={video.title}
        className="h-[540px] w-full bg-white"
        loading="lazy"
        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  )
}

function groupsOf(videos: Video[]) {
  const known = new Set<string>(videoCategories)
  const titled = videoCategories
    .map((title) => ({ title, items: videos.filter((v) => v.category === title) }))
    .filter((group) => group.items.length > 0)
  const extraNames = [...new Set(videos.map((v) => v.category).filter((name) => name && !known.has(name)))]
  const extras = extraNames.map((title) => ({ title, items: videos.filter((v) => v.category === title) }))
  return [...titled, ...extras]
}

export default function Videos() {
  const { data: videos, loading, error } = useAsync(() => videoService.listPublished(), [])
  const groups = videos ? groupsOf(videos) : []

  if (!isDemoMode && !loading && (error || !videos?.length)) return null

  return (
    <section id="videos" className="border-t-2 border-dashed border-pencil bg-white/40 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-16 text-center">
          <h2 className="mb-4 text-5xl font-bold md:text-6xl">Watch Our Work</h2>
          <p className="wavy-underline inline-block px-4 text-2xl">Fresh from the edit suite.</p>
        </div>

        {loading && <p className="text-center text-2xl opacity-70" role="status">Loading videos…</p>}
        {error && isDemoMode && <p className="text-center text-xl text-marker">Videos could not be loaded.</p>}

        <div className="space-y-20">
          {groups.map((group) => {
            const vertical = group.items.some((video) => mediaPlatform(video.youtubeUrl) === 'instagram')
            return (
              <div key={group.title}>
                <h3 className="mb-8 text-center text-4xl font-bold">{group.title}</h3>
                <div className={cn('grid gap-10', vertical ? 'sm:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-2')}>
                  {group.items.map((video, i) => (
                    <article
                      key={video.id}
                      className={cn(
                        'rounded-wobblyMd border-[3px] border-pencil bg-white p-4 shadow-hard transition-transform hover:rotate-0',
                        rotations[i % rotations.length],
                      )}
                    >
                      {mediaPlatform(video.youtubeUrl) === 'instagram' ? (
                        <InstagramCard video={video} />
                      ) : (
                        <YouTubeCard video={video} />
                      )}
                      <h4 className="mt-4 text-2xl font-bold">{video.title}</h4>
                      {video.description && <p className="mt-1 text-lg opacity-80">{video.description}</p>}
                      <a
                        href={video.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block text-lg underline decoration-dashed underline-offset-4 hover:text-marker"
                      >
                        {mediaPlatform(video.youtubeUrl) === 'instagram' ? 'Open on Instagram' : 'Watch on YouTube'}
                      </a>
                    </article>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
