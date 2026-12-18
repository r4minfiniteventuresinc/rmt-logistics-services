import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowDown, ArrowUp, Briefcase, CalendarDays, Clock, Inbox, Mail, Plus, TrendingUp, UserCheck, Users,
} from 'lucide-react'
import { BarList, DailyColumns } from './charts.jsx'
import ApplicationsTable from './ApplicationsTable.jsx'
import { TableToolbar, matchesSearch, useApplications } from './Applications.jsx'
import { formatNumber, STATUS_LABELS } from './format.js'

const RECENT = 6

function DeltaPill({ current, previous }) {
  const diff = current - previous
  if (diff === 0) return <span className="pill pill-flat">No change</span>
  const up = diff > 0
  const label = previous > 0 ? `${Math.abs(Math.round((diff / previous) * 100))}%` : `${Math.abs(diff)}`
  return (
    <span className={'pill ' + (up ? 'pill-up' : 'pill-down')}>
      {up ? <ArrowUp size={12} aria-hidden="true" /> : <ArrowDown size={12} aria-hidden="true" />}
      <span className="sr-only">{up ? 'Up' : 'Down'}</span> {label}
    </span>
  )
}

function Tile({ label, value, icon: Icon, accent, children }) {
  return (
    <div className={'tile' + (accent ? ' tile-accent' : '')}>
      <div className="tile-head">
        <span>{label}</span>
        <span className="tile-icon" aria-hidden="true"><Icon size={16} /></span>
      </div>
      <div className="tile-value">{formatNumber(value)}</div>
      <div className="tile-foot">{children}</div>
    </div>
  )
}

export default function Dashboard({ request, onOpenApplications, onAddJob }) {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')

  const loadStats = useCallback(() => {
    request('/api/admin/stats').then(setStats).catch((e) => setError(e.message))
  }, [request])
  useEffect(() => { loadStats() }, [loadStats])

  // Recent list: the latest few, or (when searching/filtering) the latest 50 that match.
  const searching = !!(query || status)
  const recent = useApplications(request, { status, limit: searching ? 50 : RECENT })
  const shown = useMemo(
    () => (recent.apps || []).filter((a) => matchesSearch(a, query)).slice(0, searching ? 50 : RECENT),
    [recent.apps, query, searching]
  )

  if (error) return <p className="adm-error" role="alert">{error}</p>
  if (!stats) return <p className="adm-empty">Loading...</p>

  const a = stats.applications
  const count = (s) => a.byStatus.find((x) => x.status === s)?.count || 0
  const hired = count('hired')
  const toReview = count('new')
  const hireRate = a.total ? Math.round((hired / a.total) * 100) : 0

  // Changing a status or deleting changes the numbers too.
  const afterChange = () => loadStats()

  return (
    <div className="dash">
      {/* ---------- top row ---------- */}
      <div className="dash-top">
        <section className="panel">
          <div className="panel-row">
            <span className="panel-label">Total applications</span>
            <span className="pill pill-flat">All time</span>
          </div>
          <div className="dash-hero-figure">{formatNumber(a.total)}</div>
          <p className="dash-hero-sub">
            <DeltaPill current={a.last7Days} previous={a.previous7Days} /> this week vs last week
          </p>
          <div className="btn-row">
            <button className="pill-btn dark" onClick={() => onOpenApplications({})}>
              <Users size={17} aria-hidden="true" /> View applications
            </button>
            <button className="pill-btn" onClick={onAddJob}>
              <Plus size={17} aria-hidden="true" /> Add job
            </button>
          </div>
          <div className="inset">
            <p className="inset-title">Overview</p>
            <div className="mini-grid">
              <div className="mini">
                <div className="mini-head"><Briefcase size={15} aria-hidden="true" /> Open jobs</div>
                <strong>{stats.jobs.open}</strong>
                <small className="mini-ok">On the Careers page</small>
              </div>
              <div className="mini">
                <div className="mini-head"><Briefcase size={15} aria-hidden="true" /> Closed jobs</div>
                <strong>{stats.jobs.closed}</strong>
                <small>Hidden from the site</small>
              </div>
              <div className="mini">
                <div className="mini-head"><Mail size={15} aria-hidden="true" /> Messages</div>
                <strong>{formatNumber(stats.messages.total)}</strong>
                <small>{stats.messages.last7Days} this week</small>
              </div>
            </div>
          </div>
        </section>

        <div className="tiles">
          <Tile label="Last 7 days" value={a.last7Days} icon={TrendingUp} accent>
            <DeltaPill current={a.last7Days} previous={a.previous7Days} /> vs last week
          </Tile>
          <Tile label="Today" value={a.today} icon={CalendarDays}>
            <span className="muted">New applications today</span>
          </Tile>
          <Tile label="Hired" value={hired} icon={UserCheck}>
            <span className="pill pill-flat">{hireRate}%</span> hire rate
          </Tile>
          <Tile label="To review" value={toReview} icon={Clock}>
            <button className="link-btn" onClick={() => onOpenApplications({ status: 'new' })}>Review now</button>
          </Tile>
        </div>

        <section className="panel panel-chart">
          <h2>Applications</h2>
          <p className="panel-sub">How many people applied each day</p>
          <div className="inset">
            <DailyColumns data={a.daily} label="Last 30 days" />
          </div>
        </section>
      </div>

      {/* ---------- bottom row ---------- */}
      <div className="dash-bottom">
        <div className="dash-side">
          <section className="panel">
            <h2 className="h-sm">Hiring progress</h2>
            <div className="progress" role="img" aria-label={`${hired} hired out of ${a.total} applicants`}>
              <span style={{ width: `${a.total ? (hired / a.total) * 100 : 0}%` }} />
            </div>
            <div className="panel-row small">
              <span><strong>{formatNumber(hired)}</strong> hired out of</span>
              <strong>{formatNumber(a.total)}</strong>
            </div>
            <ul className="status-list">
              {a.byStatus.map((s) => (
                <li key={s.status}>
                  <button className="status-row" onClick={() => onOpenApplications({ status: s.status })}>
                    <span className={'status-dot s-' + s.status}><i aria-hidden="true" />{STATUS_LABELS[s.status]}</span>
                    <strong>{formatNumber(s.count)}</strong>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="panel">
            <BarList
              title="Top jobs"
              total={a.total}
              rows={a.byJob.slice(0, 5).map((j) => ({ key: j.jobId || 'general', label: j.title, count: j.count }))}
            />
          </section>

        </div>

        <div className="dash-main">
          <section className="panel">
            <div className="panel-head">
              <h2>Recent applications</h2>
              <TableToolbar query={query} onQuery={setQuery} status={status} onStatus={setStatus} />
            </div>
            {recent.error && <p className="adm-error" role="alert">{recent.error}</p>}
            {recent.apps && (
              <ApplicationsTable
                apps={shown}
                onChangeStatus={async (app, s) => { await recent.changeStatus(app, s); afterChange() }}
                onDelete={async (app) => { await recent.remove(app); afterChange() }}
                onResume={recent.openResume}
                emptyText={searching ? 'No applications match your search or filter.' : 'No applications yet. They will appear here when people apply on the Careers page.'}
              />
            )}
            {!searching && a.total > RECENT && (
              <div className="panel-foot">
                <button className="pill-btn" onClick={() => onOpenApplications({})}>
                  <Inbox size={17} aria-hidden="true" /> View all {formatNumber(a.total)} applications
                </button>
              </div>
            )}
          </section>
          <section className="panel">
            <BarList
              title="Preferred location"
              total={a.total}
              rows={a.byLocation.slice(0, 5).map((l) => ({ key: l.location, label: l.location, count: l.count }))}
            />
          </section>
        </div>
      </div>
    </div>
  )
}
