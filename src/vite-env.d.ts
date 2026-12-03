/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 'demo' (default, static sample data) or 'production' (PHP API). */
  readonly VITE_APP_MODE?: string
  /** Base URL of the PHP API, e.g. /backend/api or https://example.com/backend/api */
  readonly VITE_API_BASE_URL?: string
  /** Optional: a third-party form endpoint (e.g. Formspree) that really delivers demo-mode enquiries. */
  readonly VITE_DEMO_CONTACT_ENDPOINT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
