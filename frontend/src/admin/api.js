// Talks to the backend's admin routes. The session lives in sessionStorage,
// so closing the browser tab logs the admin out.
export const API_URL = import.meta.env?.VITE_API_URL

const KEY = 'rmt-admin-session'

export function loadSession() {
  try {
    const s = JSON.parse(sessionStorage.getItem(KEY))
    if (s?.token && new Date(s.expiresAt) > new Date()) return s
  } catch {
    /* ignore */
  }
  sessionStorage.removeItem(KEY)
  return null
}

export function saveSession(s) {
  sessionStorage.setItem(KEY, JSON.stringify(s))
}

export function clearSession() {
  sessionStorage.removeItem(KEY)
}

export class AuthError extends Error {}

// `body` is sent as JSON, or as-is when it is a file/Blob (image uploads).
// Pass `as: 'blob'` to get a file back instead of JSON.
export async function api(path, { method = 'GET', body, token, as } = {}) {
  const isFile = body instanceof Blob
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': isFile ? body.type : 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : isFile ? body : JSON.stringify(body),
  })
  if (res.status === 204) return null
  if (as === 'blob' && res.ok) return res.blob()
  const data = await res.json().catch(() => ({}))
  if (res.status === 401 && token) throw new AuthError(data.error || 'Please log in again.')
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
  return data
}
