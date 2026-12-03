/**
 * Runtime environment. The only place that decides whether the app talks to
 * static demo data or the PHP + MariaDB backend.
 *
 *   VITE_APP_MODE=demo        -> GitHub Pages demo (default)
 *   VITE_APP_MODE=production  -> Hostinger, uses VITE_API_BASE_URL
 *
 * Values are baked in at build time by Vite. Never put secrets here: everything
 * in this file ends up in the public JavaScript bundle.
 */
export type AppMode = 'demo' | 'production'

// A plain literal comparison lets Vite/Rollup fold this at build time, so a
// production build drops the demo data and mock services entirely.
const IS_PRODUCTION = import.meta.env.VITE_APP_MODE === 'production'

export const appMode: AppMode = IS_PRODUCTION ? 'production' : 'demo'

/** Use this (not env.isDemo) to pick implementations, so unused code is tree-shaken. */
export const isDemoMode = !IS_PRODUCTION

export const env = {
  mode: appMode,
  isDemo: !IS_PRODUCTION,
  isProduction: IS_PRODUCTION,
  /** No trailing slash. */
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL ?? '/backend/api').trim().replace(/\/+$/, ''),
  /** Optional real delivery for contact enquiries while in demo mode. */
  demoContactEndpoint: (import.meta.env.VITE_DEMO_CONTACT_ENDPOINT ?? '').trim(),
} as const
