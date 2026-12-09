export function formatDate(iso) {
  return new Date(iso).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })
}

// "2026-12-08" -> "Dec 8"
export function formatDay(key, opts = { month: 'short', day: 'numeric' }) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-PH', opts)
}

export function formatNumber(n) {
  return n.toLocaleString('en-PH')
}

export const STATUS_LABELS = { new: 'New', contacted: 'Contacted', hired: 'Hired', rejected: 'Rejected' }
export const STATUSES = Object.keys(STATUS_LABELS)
