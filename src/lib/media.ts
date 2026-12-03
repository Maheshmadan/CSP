import { getYouTubeId, youTubeWatchUrl } from './youtube'

/** Instagram reel shortcode from a /reel/ URL. */
export function instagramReelCode(url: string): string | null {
  try {
    const match = new URL(url.trim()).pathname.match(/\/reel\/([\w-]+)/)
    return match ? match[1] : null
  } catch {
    return null
  }
}

export const instagramReelUrl = (code: string) => `https://www.instagram.com/reel/${code}/`

export type MediaPlatform = 'youtube' | 'instagram'

/** YouTube and Instagram reel links are the only kinds the site can show. */
export function mediaPlatform(url: string): MediaPlatform | null {
  if (getYouTubeId(url)) return 'youtube'
  if (instagramReelCode(url)) return 'instagram'
  return null
}

/** Canonical watch URL, or null when the link is not a YouTube video or Instagram reel. */
export function normalizeMediaUrl(url: string): string | null {
  const youtubeId = getYouTubeId(url)
  if (youtubeId) return youTubeWatchUrl(youtubeId)
  const code = instagramReelCode(url)
  if (code) return instagramReelUrl(code)
  return null
}
