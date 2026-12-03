import { lazy, Suspense, useEffect } from 'react'
import SitePage from './components/site/SitePage'
import { useHashRoute } from './lib/useHashRoute'

// The admin area is a separate chunk: visitors of the public site never download it.
const AdminApp = lazy(() => import('./components/admin/AdminApp'))

export default function App() {
  const { isAdmin, adminSection } = useHashRoute()

  useEffect(() => {
    document.title = isAdmin ? 'Admin | CS Production' : 'CS Production | Creative Content Agency'
  }, [isAdmin])

  if (isAdmin) {
    return (
      <Suspense fallback={<p className="p-10 text-center text-2xl" role="status">Loading admin…</p>}>
        <AdminApp section={adminSection} />
      </Suspense>
    )
  }
  return <SitePage />
}
