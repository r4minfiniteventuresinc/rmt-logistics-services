// Admin shell: login gate, top bar, side rail, page title. Each section lives in its own file.
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Briefcase, ChevronDown, Globe, Inbox, LayoutGrid, LogOut, Mail, Newspaper } from 'lucide-react'
import logo from '../assets/rmt-logo.png'
import { AuthError, api, clearSession, loadSession } from './api.js'
import Login from './Login.jsx'
import Dashboard from './Dashboard.jsx'
import Jobs from './Jobs.jsx'
import Applications from './Applications.jsx'
import Messages from './Messages.jsx'
import Posts from './Posts.jsx'
import './Admin.css'

// Keeps search engines out of the admin page while it is open.
function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    const oldTitle = document.title
    document.title = 'Admin | RMT Logistics Services'
    return () => {
      meta.remove()
      document.title = oldTitle
    }
  }, [])
}

function greeting() {
  const hour = Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Manila' }).format(new Date()))
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

const TABS = [
  { key: 'dashboard', label: 'Overview', icon: LayoutGrid },
  { key: 'applications', label: 'Applications', icon: Inbox },
  { key: 'jobs', label: 'Jobs', icon: Briefcase },
  { key: 'news', label: 'News', icon: Newspaper },
  { key: 'messages', label: 'Messages', icon: Mail },
]

const TITLES = {
  applications: ['Applications', 'Everyone who applied through the Careers page.'],
  jobs: ['Jobs', 'Add, edit, close or reopen the roles shown on the Careers page.'],
  news: ['News & Updates', 'Posts about company events, team activities and announcements for the News page.'],
  messages: ['Messages', 'Messages sent through the Contact page.'],
}

function UserMenu({ username, onLogout }) {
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
    <div className="user-menu" ref={ref}>
      <button className="user-chip" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span className="avatar lg" aria-hidden="true">{username.charAt(0).toUpperCase()}</span>
        <span className="user-text">
          <strong>{username}</strong>
          <small>Administrator</small>
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && (
        <div className="row-menu-list user-menu-list" role="menu">
          <Link role="menuitem" to="/"><Globe size={16} aria-hidden="true" /> View website</Link>
          <button role="menuitem" className="danger" onClick={onLogout}><LogOut size={16} aria-hidden="true" /> Log out</button>
        </div>
      )}
    </div>
  )
}

export default function Admin() {
  useNoIndex()
  const [session, setSession] = useState(loadSession)
  const [notice, setNotice] = useState('')
  const [tab, setTab] = useState('dashboard')
  const [appFilter, setAppFilter] = useState('')
  const [addingJob, setAddingJob] = useState(false)
  const [toReview, setToReview] = useState(0)

  const logout = useCallback((message = '') => {
    clearSession()
    setSession(null)
    setNotice(message)
  }, [])

  // Every admin request goes through here; an expired session sends you back to login.
  const request = useCallback(
    async (path, opts) => {
      try {
        return await api(path, { ...opts, token: session?.token })
      } catch (err) {
        if (err instanceof AuthError) logout('Your session expired. Please log in again.')
        throw err
      }
    },
    [session, logout]
  )

  // Bell badge: applications still marked "New". Refreshed on tab change and every minute.
  const refreshBadge = useCallback(() => {
    if (!session) return
    request('/api/admin/stats')
      .then((s) => setToReview(s.applications.byStatus.find((x) => x.status === 'new')?.count || 0))
      .catch(() => {})
  }, [session, request])
  useEffect(() => {
    refreshBadge()
    const t = setInterval(refreshBadge, 60_000)
    return () => clearInterval(t)
  }, [refreshBadge, tab])

  if (!session) {
    return <Login notice={notice} onLogin={(s) => { setNotice(''); setSession(s) }} />
  }

  function openTab(key) {
    setAppFilter('')
    setAddingJob(false)
    setTab(key)
  }
  function openApplications({ status } = {}) {
    setAppFilter(status || '')
    setTab('applications')
  }

  let content
  if (tab === 'dashboard') {
    content = (
      <Dashboard
        request={request}
        onOpenApplications={openApplications}
        onAddJob={() => { setAddingJob(true); setTab('jobs') }}
      />
    )
  } else if (tab === 'applications') {
    content = <Applications key={appFilter} request={request} initialStatus={appFilter} onChange={refreshBadge} />
  } else if (tab === 'jobs') {
    content = <Jobs request={request} startAdding={addingJob} />
  } else if (tab === 'news') {
    content = <Posts request={request} />
  } else {
    content = <Messages request={request} />
  }

  const [title, subtitle] =
    tab === 'dashboard'
      ? [`${greeting()}, ${session.username}`, 'Here is how hiring is going at RMT Logistics Services.']
      : TITLES[tab]

  return (
    <div className="adm">
      <div className="adm-shell">
        <header className="adm-top">
          <Link to="/" className="logo-pill" aria-label="RMT Logistics Services website">
            <img src={logo} alt="RMT Logistics Services" />
          </Link>

          <nav className="pill-nav" aria-label="Admin sections">
            {TABS.map((t) => (
              <button
                key={t.key}
                className={tab === t.key ? 'active' : ''}
                aria-current={tab === t.key ? 'page' : undefined}
                onClick={() => openTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <div className="top-right">
            <div className="icon-group">
              <button
                className="adm-icon-btn"
                aria-label={toReview ? `${toReview} new applications to review` : 'No new applications'}
                title={toReview ? `${toReview} new applications to review` : 'No new applications'}
                onClick={() => openApplications({ status: 'new' })}
              >
                <Bell size={19} aria-hidden="true" />
                {toReview > 0 && <span className="badge">{toReview > 99 ? '99+' : toReview}</span>}
              </button>
            </div>
            <UserMenu username={session.username} onLogout={() => logout()} />
          </div>
        </header>

        <div className="adm-body">
          <aside className="rail" aria-label="Shortcuts">
            <div className="rail-group">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  className={'rail-btn' + (tab === t.key ? ' active' : '')}
                  aria-label={t.label}
                  title={t.label}
                  onClick={() => openTab(t.key)}
                >
                  <t.icon size={19} aria-hidden="true" />
                </button>
              ))}
            </div>
            <div className="rail-group">
              <Link className="rail-btn" to="/" aria-label="View website" title="View website">
                <Globe size={19} aria-hidden="true" />
              </Link>
              <button className="rail-btn" aria-label="Log out" title="Log out" onClick={() => logout()}>
                <LogOut size={19} aria-hidden="true" />
              </button>
            </div>
          </aside>

          <main className="adm-main">
            <div className="page-title">
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>
            {content}
          </main>
        </div>
      </div>
    </div>
  )
}
