import { useState } from 'react'
import { PageHero } from '../components/Blocks.jsx'
import { SITE } from '../data/content.js'
import heroImage from '../assets/hero-contact.jpg'
import './Contact.css'

// To send real messages, set VITE_API_URL in your hosting settings (for example the Render backend URL).
// The form posts JSON to `${VITE_API_URL}/api/contact` with { senderType, name, contact, message }.
const API_URL = typeof import.meta !== 'undefined' ? import.meta.env?.VITE_API_URL : undefined

function CopyValue({ value }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard blocked: the text is still selectable */
    }
  }
  return (
    <>
      <span>{value}</span>
      <button className="copy-btn" type="button" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
    </>
  )
}

const SENDER_TYPES = [
  { value: 'employer', label: 'Employer' },
  { value: 'job-seeker', label: 'Job seeker' },
]
const EMPTY_FORM = { senderType: '', name: '', contact: '', message: '' }

export default function Contact() {
  const [form, setForm] = useState(EMPTY_FORM)
  const [status, setStatus] = useState('idle') // idle | sending | sent | preview | error

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    if (!API_URL) {
      setStatus('preview')
      return
    }
    setStatus('sending')
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error('Request failed')
      setStatus('sent')
      setForm(EMPTY_FORM)
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="contact-page">
      <PageHero
        eyebrow="Contact us"
        title="Let's talk."
        className="photo-hero"
        style={{ '--hero-image': `url(${heroImage})`, '--hero-position': 'right top', '--hero-position-mobile': '60% top' }}
      >
        Send us a message or give us a call. Whether you need manpower or a job, we're ready to talk.
      </PageHero>

      <section className="band contact sec">
        <div className="wrap contact-grid">
          <dl className="dl">
            <div><dt>Office</dt><dd>{SITE.address}</dd></div>
            <div><dt>Phone</dt><dd><CopyValue value={SITE.phone} /></dd></div>
            <div><dt>Email</dt><dd><CopyValue value={SITE.email} /></dd></div>
            <div><dt>Office hours</dt><dd>{SITE.hours[0]}<br />{SITE.hours[1]}</dd></div>
            <div>
              <dt>Social</dt>
              <dd>
                <a href={SITE.facebook} target="_blank" rel="noopener noreferrer">Facebook: RMT Logistics Services</a>
                <br />TikTok: {SITE.tiktok}
              </dd>
            </div>
          </dl>

          <form onSubmit={onSubmit}>
            <fieldset className="sender-type">
              <legend>I am contacting as</legend>
              <div className="sender-options">
                {SENDER_TYPES.map((t) => (
                  <label key={t.value}>
                    <input
                      type="radio"
                      name="senderType"
                      value={t.value}
                      required
                      checked={form.senderType === t.value}
                      onChange={set('senderType')}
                    />
                    <span>{t.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label htmlFor="f-name">Name
              <input id="f-name" type="text" autoComplete="name" required value={form.name} onChange={set('name')} />
            </label>
            <label htmlFor="f-contact">Email or mobile number
              <input id="f-contact" type="text" autoComplete="email" required value={form.contact} onChange={set('contact')} />
            </label>
            <label htmlFor="f-msg">Message
              <textarea id="f-msg" required value={form.message} onChange={set('message')} />
            </label>
            <button className="btn btn-dark" type="submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending...' : 'Send Message'}
            </button>
            {status === 'sent' && (
              <div className="ok" role="status">Salamat! We got your message and will get back to you soon.</div>
            )}
            {status === 'preview' && (
              <div className="ok" role="status">
                Salamat! We got your message and will get back to you soon.
                <small>Preview only. This form is not connected to an inbox yet (set VITE_API_URL).</small>
              </div>
            )}
            {status === 'error' && (
              <div className="ok err" role="alert">
                We could not send your message. Please try again, or call {SITE.phone}.
              </div>
            )}
          </form>
        </div>
      </section>
    </div>
  )
}
