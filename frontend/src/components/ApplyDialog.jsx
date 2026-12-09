// Job application form, opened from a role card on the Careers page.
// Sends POST {VITE_API_URL}/api/applications.
import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { JOB_LOCATIONS, SITE } from '../data/content.js'
import './ApplyDialog.css'

const API_URL = import.meta.env?.VITE_API_URL
const EMPTY = { name: '', contact: '', location: '', message: '' }

export default function ApplyDialog({ job, onClose }) {
  const ref = useRef(null)
  const [form, setForm] = useState(EMPTY)
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    const close = () => onClose()
    dialog.addEventListener('close', close)
    return () => dialog.removeEventListener('close', close)
  }, [onClose])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setStatus('sending')
    setError('')
    try {
      const res = await fetch(`${API_URL}/api/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, jobId: job.id }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Request failed')
      setStatus('sent')
    } catch (err) {
      setError(err.message === 'Failed to fetch' ? '' : err.message)
      setStatus('error')
    }
  }

  return (
    <dialog
      ref={ref}
      className="apply-dialog"
      aria-labelledby="apply-title"
      // Click on the dark backdrop closes it.
      onClick={(e) => e.target === ref.current && ref.current.close()}
    >
      <div className="apply-inner">
        <button className="apply-close" type="button" aria-label="Close" onClick={() => ref.current.close()}>
          <X size={20} aria-hidden="true" />
        </button>

        {status === 'sent' ? (
          <div className="apply-done" role="status">
            <h2 id="apply-title">Salamat, {form.name.split(' ')[0]}!</h2>
            <p>
              We received your application for <strong>{job.title}</strong>. Our recruitment team will contact you
              through {form.contact}.
            </p>
            <button className="btn btn-orange" type="button" onClick={() => ref.current.close()}>Done</button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <p className="eyebrow">Apply for this role</p>
            <h2 id="apply-title">{job.title}</h2>

            <label>
              Full name
              <input required maxLength={120} autoComplete="name" value={form.name} onChange={set('name')} />
            </label>
            <label>
              Mobile number or email
              <input required maxLength={120} autoComplete="tel" value={form.contact} onChange={set('contact')} placeholder="e.g. 0917 123 4567" />
            </label>
            <label>
              <span>Preferred work location <span className="opt">(optional)</span></span>
              <select value={form.location} onChange={set('location')}>
                <option value="">No preference</option>
                {JOB_LOCATIONS.map((l) => <option key={l}>{l}</option>)}
              </select>
            </label>
            <label>
              <span>Tell us about yourself <span className="opt">(optional)</span></span>
              <textarea maxLength={2000} rows={3} value={form.message} onChange={set('message')} placeholder="Experience, license, vehicle, availability..." />
            </label>

            {status === 'error' && (
              <p className="apply-error" role="alert">
                {error || 'We could not send your application.'} Please try again, or call {SITE.phone}.
              </p>
            )}

            <button className="btn btn-orange apply-submit" type="submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending...' : 'Submit application'}
            </button>
          </form>
        )}
      </div>
    </dialog>
  )
}
