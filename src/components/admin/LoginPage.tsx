import { useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, Eye, EyeOff, Loader2, Lock } from 'lucide-react'
import { isDemoMode } from '../../config/environment'
import { isValidEmail } from '../../lib/validation'
import { authService, DEMO_ADMIN_HINT } from '../../services/authService'
import type { AdminSession } from '../../services/types'
import Button from '../ui/Button'
import Input, { Field, describedBy } from '../ui/Input'

export default function LoginPage({
  onLoggedIn,
  initialError,
  notice,
}: {
  onLoggedIn: (s: AdminSession) => void
  initialError?: string | null
  notice?: string | null
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState<string | null>(initialError ?? null)
  const [submitting, setSubmitting] = useState(false)
  const inFlight = useRef(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (inFlight.current) return
    const found: typeof errors = {}
    if (!email.trim()) found.email = 'Please enter your email.'
    else if (!isValidEmail(email.trim())) found.email = 'Please enter a valid email address.'
    if (!password) found.password = 'Please enter your password.'
    setErrors(found)
    setFormError(null)
    if (found.email || found.password) {
      document.getElementById(found.email ? 'login-email' : 'login-password')?.focus()
      return
    }

    inFlight.current = true
    setSubmitting(true)
    try {
      onLoggedIn(await authService.login(email.trim(), password))
    } catch (err) {
      setPassword('')
      setFormError(err instanceof Error ? err.message : 'Login failed. Please try again.')
    } finally {
      inFlight.current = false
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <main className="w-full max-w-md">
        <a href="#top" className="mb-6 inline-flex items-center gap-2 text-xl hover:text-marker">
          <ArrowLeft aria-hidden className="h-5 w-5" /> Back to website
        </a>
        <div className="rounded-wobblyMd border-[4px] border-pencil bg-white p-8 shadow-hard-lg sm:p-10">
          <div className="mb-6 text-center">
            <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-pencil">
              <Lock aria-hidden className="h-8 w-8" />
            </span>
            <h1 className="text-4xl font-bold">Admin Login</h1>
            <p className="mt-1 text-lg opacity-70">
              CS <span className="text-marker">Production</span> dashboard
            </p>
          </div>

          {isDemoMode && (
            <div className="mb-6 rounded-wobblySm border-2 border-dashed border-pencil bg-postit p-4 text-lg">
              <p className="font-bold">Demo mode: no real authentication</p>
              <p>This only opens a mock dashboard with sample data. Use:</p>
              <p className="mt-1 font-mono text-base">
                {DEMO_ADMIN_HINT.email}
                <br />
                {DEMO_ADMIN_HINT.password}
              </p>
            </div>
          )}

          {notice && (
            <p className="mb-4 rounded-wobblySm border-2 border-pen p-3 text-lg text-pen" role="status">
              {notice}
            </p>
          )}

          <form onSubmit={onSubmit} noValidate className="space-y-5">
            <Field id="login-email" label="Email" error={errors.email}>
              <Input
                id="login-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                invalid={!!errors.email}
                aria-describedby={describedBy('login-email', errors.email)}
                required
              />
            </Field>

            <Field id="login-password" label="Password" error={errors.password}>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  invalid={!!errors.password}
                  aria-describedby={describedBy('login-password', errors.password)}
                  className="pr-14"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 hover:text-marker"
                >
                  {showPassword ? <EyeOff aria-hidden className="h-6 w-6" /> : <Eye aria-hidden className="h-6 w-6" />}
                </button>
              </div>
            </Field>

            {formError && (
              <p className="rounded-wobblySm border-2 border-marker p-3 text-lg font-bold text-marker" role="alert">
                {formError}
              </p>
            )}

            <Button type="submit" variant="accent" size="lg" className="w-full" disabled={submitting} aria-busy={submitting}>
              {submitting ? (
                <>
                  <Loader2 aria-hidden className="h-6 w-6 animate-spin" /> Signing in…
                </>
              ) : (
                'Login'
              )}
            </Button>
          </form>
        </div>
      </main>
    </div>
  )
}
