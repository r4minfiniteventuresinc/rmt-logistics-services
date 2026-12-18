// Applications as a table. Click a row to see the applicant's message; "⋯" changes status or deletes.
import { Fragment, useEffect, useRef, useState } from 'react'
import { Check, Download, Ellipsis, FileText } from 'lucide-react'
import { formatDate, STATUS_LABELS, STATUSES } from './format.js'

export function StatusDot({ status }) {
  return (
    <span className={'status-dot s-' + status}>
      <i aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  )
}

function RowMenu({ app, onChangeStatus, onDelete }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="row-menu" ref={ref} onClick={(e) => e.stopPropagation()}>
      <button
        className="adm-icon-btn sm"
        aria-label={`Actions for ${app.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Ellipsis size={18} aria-hidden="true" />
      </button>
      {open && (
        <div className="row-menu-list" role="menu">
          <p className="row-menu-label">Set status</p>
          {STATUSES.map((s) => (
            <button
              key={s}
              role="menuitemradio"
              aria-checked={app.status === s}
              onClick={() => { setOpen(false); onChangeStatus(app, s) }}
            >
              <StatusDot status={s} />
              {app.status === s && <Check size={15} aria-hidden="true" />}
            </button>
          ))}
          {onDelete && (
            <>
              <hr />
              <button role="menuitem" className="danger" onClick={() => { setOpen(false); onDelete(app) }}>
                Delete application
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function formatSize(bytes) {
  if (!bytes) return ''
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export default function ApplicationsTable({ apps, onChangeStatus, onDelete, onResume, emptyText = 'No applications yet.' }) {
  const [openId, setOpenId] = useState(null)

  if (apps.length === 0) return <p className="adm-empty">{emptyText}</p>

  return (
    <div className="table-wrap">
      <table className="adm-table">
        <thead>
          <tr>
            <th>Applicant</th>
            <th className="hide-xs">Job</th>
            <th className="hide-sm">Location</th>
            <th>Status</th>
            <th className="hide-sm">Date</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {apps.map((a) => {
            const open = openId === a.id
            return (
              <Fragment key={a.id}>
                <tr
                  className={'clickable' + (open ? ' open' : '')}
                  onClick={() => setOpenId(open ? null : a.id)}
                  aria-expanded={open}
                >
                  <td>
                    <div className="cell-person">
                      <span className="avatar" aria-hidden="true">{a.name.trim().charAt(0).toUpperCase()}</span>
                      <div>
                        <strong>{a.name}</strong>
                        <small>{a.contact}</small>
                        <small className="show-xs">{a.jobTitle || 'General application'}</small>
                      </div>
                    </div>
                  </td>
                  <td className="hide-xs">{a.jobTitle || <span className="muted">General</span>}</td>
                  <td className="hide-sm">{a.location || <span className="muted">—</span>}</td>
                  <td><StatusDot status={a.status} /></td>
                  <td className="hide-sm nowrap">{formatDate(a.createdAt)}</td>
                  <td className="cell-actions">
                    <RowMenu app={a} onChangeStatus={onChangeStatus} onDelete={onDelete} />
                  </td>
                </tr>
                {open && (
                  <tr className="row-detail">
                    <td colSpan={6}>
                      <dl>
                        <div><dt>Contact</dt><dd>{a.contact}</dd></div>
                        <div><dt>Applied</dt><dd>{formatDate(a.createdAt)}</dd></div>
                        <div><dt>Preferred location</dt><dd>{a.location || 'No preference'}</dd></div>
                        <div className="wide">
                          <dt>Resume</dt>
                          <dd>
                            {a.resume ? (
                              <span className="resume-actions">
                                <button className="adm-btn" onClick={(e) => { e.stopPropagation(); onResume?.(a) }}>
                                  <FileText size={15} aria-hidden="true" />
                                  <span className="resume-name">{a.resumeName}</span>
                                  {a.resumeSize ? <small>{formatSize(a.resumeSize)}</small> : null}
                                </button>
                                <button
                                  className="adm-icon-btn sm"
                                  aria-label={`Download ${a.resumeName}`}
                                  title="Download"
                                  onClick={(e) => { e.stopPropagation(); onResume?.(a, { download: true }) }}
                                >
                                  <Download size={16} aria-hidden="true" />
                                </button>
                              </span>
                            ) : (
                              <span className="muted">No resume (applied before uploads were added)</span>
                            )}
                          </dd>
                        </div>
                        {a.message && <div className="wide"><dt>Message</dt><dd>{a.message}</dd></div>}
                      </dl>
                    </td>
                  </tr>
                )}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
