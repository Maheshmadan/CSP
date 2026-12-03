/**
 * Thin client for the PHP REST API (production mode only).
 * Every response from backend/api/* has the shape
 *   { success: true,  data: ... }
 *   { success: false, error: { message, fields? } }
 */
import { env } from '../config/environment'

export class ApiError extends Error {
  status: number
  fields: Record<string, string>
  constructor(message: string, status: number, fields: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
  }
}

/** CSRF token issued by the server with the admin session (kept in memory only). */
let csrfToken: string | null = null
export const setCsrfToken = (token: string | null) => {
  csrfToken = token
}

type Method = 'GET' | 'POST'

export async function apiRequest<T>(
  path: string,
  options: { method?: Method; body?: unknown; query?: Record<string, string | number | undefined> } = {},
): Promise<T> {
  const { method = 'GET', body, query } = options
  const qs = query
    ? '?' +
      Object.entries(query)
        .filter(([, v]) => v !== undefined && v !== '')
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join('&')
    : ''

  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (method !== 'GET' && csrfToken) headers['X-CSRF-Token'] = csrfToken

  let res: Response
  try {
    res = await fetch(`${env.apiBaseUrl}/${path}${qs}`, {
      method,
      headers,
      credentials: 'include',
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('Could not reach the server. Please check your connection and try again.', 0)
  }

  let json: { success?: boolean; data?: T; error?: { message?: string; fields?: Record<string, string> } }
  try {
    json = await res.json()
  } catch {
    throw new ApiError('The server returned an unexpected response. Please try again later.', res.status)
  }

  if (!res.ok || !json.success) {
    throw new ApiError(
      json.error?.message ?? 'Something went wrong. Please try again.',
      res.status,
      json.error?.fields ?? {},
    )
  }
  return json.data as T
}
