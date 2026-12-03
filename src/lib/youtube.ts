/** Extracts the 11-character video id from common YouTube URL formats. */
export function getYouTubeId(url: string): string | null {
  const value = url.trim()
  if (/^[\w-]{11}$/.test(value)) return value
  let parsed: URL
  try {
    parsed = new URL(value)
  } catch {
    return null
  }
  const host = parsed.hostname.replace(/^www\.|^m\./, '')
  let id: string | null = null
  if (host === 'youtu.be') {
    id = parsed.pathname.slice(1).split('/')[0]
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (parsed.pathname === '/watch') id = parsed.searchParams.get('v')
    else {
      const m = parsed.pathname.match(/^\/(embed|shorts|live|v)\/([\w-]{11})/)
      id = m ? m[2] : null
    }
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null
}

export const youTubeEmbedUrl = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`

export const youTubeThumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`

export const youTubeWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`
