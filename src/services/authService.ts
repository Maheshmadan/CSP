/**
 * Admin authentication.
 *
 * PRODUCTION: the PHP API checks the password against a bcrypt/argon2 hash in
 * MariaDB, keeps the login in an HttpOnly server-side session cookie, and
 * returns a CSRF token that is kept in memory and sent with every change.
 *
 * DEMO: a mock login that only unlocks the mock dashboard with sample data.
 * It protects nothing and is labelled as a demo everywhere it appears. The demo
 * credentials below are intentionally public and are NOT production credentials.
 */
import { isDemoMode } from '../config/environment'
import { apiRequest, setCsrfToken } from './api'
import { demoDelay } from './demoStore'
import type { AdminSession, AdminUser } from './types'

export const DEMO_ADMIN_HINT = { email: 'demo@example.com', password: 'demo-only' } as const

export interface AuthService {
  getSession(): Promise<AdminSession>
  login(email: string, password: string): Promise<AdminSession>
  logout(): Promise<void>
}

type ServerSession = { authenticated: boolean; user: AdminUser | null; csrfToken: string | null }

const apiAuthService: AuthService = {
  async getSession() {
    const s = await apiRequest<ServerSession>('auth/session.php')
    setCsrfToken(s.csrfToken)
    return { authenticated: s.authenticated, user: s.user, demo: false }
  },
  async login(email, password) {
    const s = await apiRequest<ServerSession>('auth/login.php', { method: 'POST', body: { email, password } })
    setCsrfToken(s.csrfToken)
    return { authenticated: s.authenticated, user: s.user, demo: false }
  },
  async logout() {
    try {
      await apiRequest('auth/logout.php', { method: 'POST' })
    } finally {
      setCsrfToken(null)
    }
  },
}

/** Demo login state lives only in memory: a reload logs the demo admin out. */
let demoUser: AdminUser | null = null

const demoAuthService: AuthService = {
  async getSession() {
    return { authenticated: demoUser !== null, user: demoUser, demo: true }
  },
  async login(email, password) {
    await demoDelay(500)
    if (email.trim().toLowerCase() !== DEMO_ADMIN_HINT.email || password !== DEMO_ADMIN_HINT.password) {
      throw new Error('Incorrect email or password. (Demo mode: use the demo login shown below.)')
    }
    demoUser = { id: 0, name: 'Demo Admin', email: DEMO_ADMIN_HINT.email }
    return { authenticated: true, user: demoUser, demo: true }
  },
  async logout() {
    demoUser = null
  },
}

export const authService: AuthService = isDemoMode ? demoAuthService : apiAuthService
