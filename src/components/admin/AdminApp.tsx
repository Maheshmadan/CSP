import { useEffect, useState } from 'react'
import { authService } from '../../services/authService'
import type { AdminSession } from '../../services/types'
import Dashboard from './Dashboard'
import LoginPage from './LoginPage'

export default function AdminApp({ section }: { section: string }) {
  const [session, setSession] = useState<AdminSession | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    authService
      .getSession()
      .then(setSession)
      .catch((e: unknown) => {
        setLoadError(e instanceof Error ? e.message : 'Could not check your session.')
        setSession({ authenticated: false, user: null, demo: false })
      })
  }, [])

  if (!session) {
    return <p className="p-10 text-center text-2xl" role="status">Checking session…</p>
  }

  if (!session.authenticated || !session.user) {
    return (
      <LoginPage
        initialError={loadError}
        notice={notice}
        onLoggedIn={(s) => {
          setNotice(null)
          setLoadError(null)
          setSession(s)
        }}
      />
    )
  }

  return (
    <Dashboard
      section={section}
      user={session.user}
      demo={session.demo}
      onLoggedOut={(reason) => {
        setNotice(reason ?? null)
        setSession({ authenticated: false, user: null, demo: session.demo })
      }}
    />
  )
}
