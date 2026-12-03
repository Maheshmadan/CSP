import { isDemoMode } from '../../config/environment'

/** Shown only in demo mode, so nobody mistakes the preview for the live site. */
export default function DemoBanner() {
  if (!isDemoMode) return null
  return (
    <div className="border-b-2 border-dashed border-pencil bg-postit px-4 py-2 text-center text-base md:text-lg">
      <strong>Demo preview.</strong> Reviews and videos are sample content; the contact form and admin area run in demo mode.
    </div>
  )
}
