import { useEffect, useState } from 'react'
import { formatDate } from './format.js'

const SENDER_LABELS = { employer: 'Employer', 'job-seeker': 'Job seeker' }

export default function Messages({ request }) {
  const [msgs, setMsgs] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { request('/api/admin/messages').then(setMsgs).catch((e) => setError(e.message)) }, [request])

  async function remove(m) {
    if (!window.confirm(`Delete the message from ${m.name}? This cannot be undone.`)) return
    setError('')
    try {
      await request(`/api/admin/messages/${m.id}`, { method: 'DELETE' })
      setMsgs((list) => list.filter((x) => x.id !== m.id))
    } catch (e) { setError(e.message) }
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>Inbox</h2>
          <p>{msgs ? `${msgs.length} message(s)` : 'Loading...'}</p>
        </div>
      </div>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <div className="adm-list">
        {msgs?.length === 0 && <p className="adm-empty">No messages yet.</p>}
        {msgs?.map((m) => (
          <div className="item adm-row" key={m.id}>
            <div className="cell-person top">
              <span className="avatar" aria-hidden="true">{m.name.trim().charAt(0).toUpperCase()}</span>
              <div>
              <h3>
                {m.name}
                {SENDER_LABELS[m.senderType] && (
                  <span className={`adm-badge sender-${m.senderType}`}>{SENDER_LABELS[m.senderType]}</span>
                )}
              </h3>
              <p className="adm-meta">{m.contact} · {formatDate(m.createdAt)}</p>
              <p className="adm-msg">{m.message}</p>
              </div>
            </div>
            <button className="adm-btn adm-btn-danger" onClick={() => remove(m)}>Delete</button>
          </div>
        ))}
      </div>
    </section>
  )
}
