import { useCallback, useEffect, useState } from 'react'
import { JOB_CATEGORIES, JOB_LOCATIONS } from '../data/content.js'
import { AuthError } from './api.js'
import { Plus } from 'lucide-react'
import { formatDate } from './format.js'

const EMPTY_JOB = { title: '', desc: '', location: JOB_LOCATIONS[0], categories: [], isOpen: true }

function JobForm({ initial, onSave, onCancel }) {
  const [job, setJob] = useState(initial)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setJob((j) => ({ ...j, [k]: e.target.value }))
  const toggleCat = (c) =>
    setJob((j) => ({
      ...j,
      categories: j.categories.includes(c) ? j.categories.filter((x) => x !== c) : [...j.categories, c],
    }))

  // Keep a location that is no longer in the list selectable when editing.
  const locations = JOB_LOCATIONS.includes(job.location) ? JOB_LOCATIONS : [job.location, ...JOB_LOCATIONS]

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onSave(job)
    } catch (err) {
      if (err instanceof AuthError) return // already sent back to login
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form className="panel adm-job-form" onSubmit={submit}>
      <h3>{initial.id ? 'Edit job' : 'New job'}</h3>
      <label>
        Title
        <input required maxLength={120} value={job.title} onChange={set('title')} placeholder="e.g. Delivery Riders" />
      </label>
      <label>
        Description
        <textarea required maxLength={2000} rows={3} value={job.desc} onChange={set('desc')} />
      </label>
      <label>
        Location
        <select value={job.location} onChange={set('location')}>
          {locations.map((l) => <option key={l}>{l}</option>)}
        </select>
      </label>
      <fieldset>
        <legend>Categories</legend>
        {JOB_CATEGORIES.map((c) => (
          <label className="adm-check" key={c}>
            <input type="checkbox" checked={job.categories.includes(c)} onChange={() => toggleCat(c)} />
            {c}
          </label>
        ))}
      </fieldset>
      <label className="adm-check">
        <input type="checkbox" checked={job.isOpen} onChange={(e) => setJob((j) => ({ ...j, isOpen: e.target.checked }))} />
        Show on Careers page (open)
      </label>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <div className="adm-actions">
        <button className="pill-btn dark" type="submit" disabled={busy}>{busy ? 'Saving...' : 'Save'}</button>
        <button className="pill-btn" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}

// `startAdding` opens the "New job" form straight away (from the Dashboard's "Add job" button).
export default function Jobs({ request, startAdding = false }) {
  const [jobs, setJobs] = useState(null)
  const [editing, setEditing] = useState(startAdding ? EMPTY_JOB : null) // null | job object (EMPTY_JOB for new)
  const [error, setError] = useState('')

  const load = useCallback(() => request('/api/admin/jobs').then(setJobs).catch((e) => setError(e.message)), [request])
  useEffect(() => { load() }, [load])

  async function save(job) {
    const body = { title: job.title, desc: job.desc, location: job.location, categories: job.categories, isOpen: job.isOpen }
    if (job.id) await request(`/api/admin/jobs/${job.id}`, { method: 'PATCH', body })
    else await request('/api/admin/jobs', { method: 'POST', body })
    setEditing(null)
    load()
  }

  async function toggleOpen(job) {
    setError('')
    try {
      await request(`/api/admin/jobs/${job.id}`, { method: 'PATCH', body: { isOpen: !job.isOpen } })
      load()
    } catch (e) { setError(e.message) }
  }

  async function remove(job) {
    if (!window.confirm(`Delete "${job.title}"? This cannot be undone.\n\nTip: use "Close" instead to just hide it from the website.`)) return
    setError('')
    try {
      await request(`/api/admin/jobs/${job.id}`, { method: 'DELETE' })
      load()
    } catch (e) { setError(e.message) }
  }

  if (editing) return <JobForm initial={editing} onSave={save} onCancel={() => setEditing(null)} />

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>All jobs</h2>
          <p>{jobs ? `${jobs.filter((j) => j.isOpen).length} open, ${jobs.filter((j) => !j.isOpen).length} closed` : 'Loading...'}</p>
        </div>
        <button className="pill-btn dark" onClick={() => setEditing(EMPTY_JOB)}>
          <Plus size={17} aria-hidden="true" /> Add job
        </button>
      </div>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <div className="adm-list">
        {jobs?.length === 0 && <p className="adm-empty">No jobs yet.</p>}
        {jobs?.map((j) => (
          <div className={'item adm-job' + (j.isOpen ? '' : ' is-closed')} key={j.id}>
            <div className="adm-job-main">
              <div className="adm-job-head">
                <h3>{j.title}</h3>
                <span className={'adm-badge ' + (j.isOpen ? 'open' : 'closed')}>{j.isOpen ? 'Open' : 'Closed'}</span>
              </div>
              <p>{j.desc}</p>
              <p className="adm-meta">
                {j.location}{j.categories.length > 0 && ` · ${j.categories.join(', ')}`} · Added {formatDate(j.createdAt)}
              </p>
            </div>
            <div className="adm-actions">
              <button className="adm-btn" onClick={() => setEditing(j)}>Edit</button>
              <button className="adm-btn" onClick={() => toggleOpen(j)}>{j.isOpen ? 'Close' : 'Reopen'}</button>
              <button className="adm-btn adm-btn-danger" onClick={() => remove(j)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
