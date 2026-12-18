import { useCallback, useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import ApplicationsTable from './ApplicationsTable.jsx'
import { STATUS_LABELS, STATUSES } from './format.js'

// Shared by the Dashboard's "Recent applications" and the Applications tab.
export function useApplications(request, { status = '', limit } = {}) {
  const [apps, setApps] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setError('')
    const qs = new URLSearchParams()
    if (status) qs.set('status', status)
    if (limit) qs.set('limit', limit)
    request(`/api/admin/applications?${qs}`).then(setApps).catch((e) => setError(e.message))
  }, [request, status, limit])
  useEffect(() => { load() }, [load])

  async function changeStatus(app, next) {
    setError('')
    setApps((list) => list.map((a) => (a.id === app.id ? { ...a, status: next } : a)))
    try {
      await request(`/api/admin/applications/${app.id}`, { method: 'PATCH', body: { status: next } })
    } catch (e) {
      setError(e.message)
      load()
    }
  }

  async function remove(app) {
    if (!window.confirm(`Delete the application from ${app.name}? This cannot be undone.`)) return
    setError('')
    try {
      await request(`/api/admin/applications/${app.id}`, { method: 'DELETE' })
      setApps((list) => list.filter((a) => a.id !== app.id))
    } catch (e) { setError(e.message) }
  }

  // PDFs and pictures open in a new tab; Word files download.
  async function openResume(app, { download = false } = {}) {
    setError('')
    const viewable = /\.(pdf|jpe?g|png)$/i.test(app.resumeName || '')
    const tab = !download && viewable ? window.open('', '_blank') : null // opened now so popup blockers allow it
    try {
      const blob = await request(`/api/admin/applications/${app.id}/resume`, { as: 'blob' })
      const url = URL.createObjectURL(blob)
      if (tab) {
        tab.location.href = url
      } else {
        const a = document.createElement('a')
        a.href = url
        a.download = app.resumeName || 'resume'
        a.click()
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch (e) {
      tab?.close()
      setError(e.message)
    }
  }

  return { apps, error, load, changeStatus, remove, openResume }
}

export function matchesSearch(a, q) {
  if (!q) return true
  const s = q.toLowerCase()
  return [a.name, a.contact, a.jobTitle, a.location, a.message].some((v) => v && v.toLowerCase().includes(s))
}

export function TableToolbar({ query, onQuery, status, onStatus }) {
  return (
    <div className="table-tools">
      <label className="search-pill">
        <Search size={17} aria-hidden="true" />
        <input type="search" placeholder="Search name, job, contact..." value={query} onChange={(e) => onQuery(e.target.value)} aria-label="Search applications" />
      </label>
      <label className="filter-pill">
        <span className="sr-only">Filter by status</span>
        <select value={status} onChange={(e) => onStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
      </label>
    </div>
  )
}

// `initialStatus` comes from clicking a status on the Dashboard or the bell.
export default function Applications({ request, initialStatus = '', onChange }) {
  const [status, setStatus] = useState(initialStatus)
  const [query, setQuery] = useState('')
  const { apps, error, changeStatus, remove, openResume } = useApplications(request, { status })

  const shown = useMemo(() => (apps || []).filter((a) => matchesSearch(a, query)), [apps, query])

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>All applications</h2>
          <p>{apps ? `${shown.length} of ${apps.length} shown` : 'Loading...'}</p>
        </div>
        <TableToolbar query={query} onQuery={setQuery} status={status} onStatus={setStatus} />
      </div>
      {error && <p className="adm-error" role="alert">{error}</p>}
      {apps && (
        <ApplicationsTable
          apps={shown}
          onChangeStatus={async (a, s) => { await changeStatus(a, s); onChange?.() }}
          onDelete={async (a) => { await remove(a); onChange?.() }}
          onResume={openResume}
          emptyText={query || status ? 'No applications match your search or filter.' : 'No applications yet.'}
        />
      )}
    </section>
  )
}
