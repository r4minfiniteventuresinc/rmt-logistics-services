// Job application form, opened from a role card on the Careers page.
// Sends POST {VITE_API_URL}/api/applications.
import { useEffect, useRef, useState } from 'react'
import { FileText, Upload, X } from 'lucide-react'
import { JOB_LOCATIONS, SITE } from '../data/content.js'
import './ApplyDialog.css'

const API_URL = import.meta.env?.VITE_API_URL
const EMPTY = { name: '', contact: '', location: '' }
const MAX_BYTES = 5 * 1024 * 1024
const ACCEPT = '.pdf,.doc,.docx,.jpg,.jpeg,.png'
const ALLOWED_EXT = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png']

function formatSize(bytes) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

// File -> base64 (without the "data:...;base64," prefix).
function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '')
    reader.onerror = () => reject(new Error('Could not read your resume file'))
    reader.readAsDataURL(file)
  })
}

export default function ApplyDialog({ job, onClose }) {
  const ref = useRef(null)
  const [form, setForm] = useState(EMPTY)
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')
  const [resume, setResume] = useState(null)
  const [fileError, setFileError] = useState('')
  const fileRef = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    const close = () => onClose()
    dialog.addEventListener('close', close)
    return () => dialog.removeEventListener('close', close)
  }, [onClose])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  function pickFile(e) {
    const file = e.target.files?.[0]
    setFileError('')
    if (status === 'error') { setStatus('idle'); setError('') }
    if (!file) return setResume(null)
    const ext = file.name.split('.').pop().toLowerCase()
    let problem = ''
    if (!ALLOWED_EXT.includes(ext)) problem = 'Please choose a PDF, Word (DOC/DOCX), JPG or PNG file.'
    else if (file.size > MAX_BYTES) problem = `That file is ${formatSize(file.size)}. The limit is 5 MB.`
    else if (file.size === 0) problem = 'That file is empty.'
    if (problem) {
      setFileError(problem)
      setResume(null)
      e.target.value = ''
      return
    }
    setResume(file)
  }

  async function submit(e) {
    e.preventDefault()
    if (!resume) {
      setFileError('Please attach your resume.')
      fileRef.current?.focus()
      return
    }
    setStatus('sending')
    setError('')
    try {
      const fileData = await toBase64(resume)
      const res = await fetch(`${API_URL}/api/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, jobId: job.id, resume: { name: resume.name, data: fileData } }),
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
            <div className="resume-field">
              <span className="resume-label" id="resume-label">Resume</span>
              <label className={'resume-drop' + (resume ? ' has-file' : '') + (fileError ? ' invalid' : '')}>
                <input
                  ref={fileRef}
                  type="file"
                  accept={ACCEPT}
                  aria-labelledby="resume-label"
                  aria-describedby="resume-hint"
                  aria-invalid={!!fileError}
                  onChange={pickFile}
                />
                {resume ? (
                  <>
                    <FileText size={22} aria-hidden="true" />
                    <span className="resume-text">
                      <strong>{resume.name}</strong>
                      <small>{formatSize(resume.size)} · Tap to change</small>
                    </span>
                  </>
                ) : (
                  <>
                    <Upload size={22} aria-hidden="true" />
                    <span className="resume-text">
                      <strong>Upload your resume</strong>
                      <small id="resume-hint">PDF, Word, JPG or PNG · up to 5 MB</small>
                    </span>
                  </>
                )}
              </label>
              {fileError && <p className="resume-error" role="alert">{fileError}</p>}
            </div>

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
