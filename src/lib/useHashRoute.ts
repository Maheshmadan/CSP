import { useEffect, useState } from 'react'

/**
 * Minimal hash router (no dependency). Works on GitHub Pages and Hostinger
 * without any server rewrite rules.
 *   #/admin, #/admin/reviews  -> admin area
 *   anything else (#services) -> public site; plain anchors keep scrolling natively
 */
export function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const isAdmin = hash === '#/admin' || hash.startsWith('#/admin/')
  const adminSection = isAdmin ? hash.replace(/^#\/admin\/?/, '').split('/')[0] : ''
  return { hash, isAdmin, adminSection }
}

export const navigate = (hash: string) => {
  window.location.hash = hash
}
