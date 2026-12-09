// Small hand-made charts for the dashboard (no chart library).
// One series each, drawn in one color; text always uses text colors, never the bar color.
import { useEffect, useRef, useState } from 'react'
import { formatDay, formatNumber } from './format.js'

// Width of an element, kept up to date as the window resizes.
function useWidth() {
  const ref = useRef(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, width]
}

// Clean axis maximum and ticks: 0, step, 2*step... with step 1, 2, 5, 10, 20...
function niceTicks(max, count = 4) {
  if (max <= 0) return [0, 1]
  const raw = max / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) || 10 * mag
  const ticks = []
  for (let v = 0; v <= max + step * 0.001; v += step) ticks.push(Math.round(v))
  if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + step)
  return [...new Set(ticks.map((t) => Math.max(t, 0)))].filter((t, i, a) => i === 0 || t > a[i - 1])
}

// Columns over time, with hover tooltip and a table view.
export function DailyColumns({ data, label }) {
  const [ref, width] = useWidth()
  const [hover, setHover] = useState(null)
  const [showTable, setShowTable] = useState(false)

  const height = 200
  const pad = { top: 12, right: 8, bottom: 26, left: 32 }
  const innerW = Math.max(width - pad.left - pad.right, 0)
  const innerH = height - pad.top - pad.bottom
  const max = Math.max(...data.map((d) => d.count), 0)
  const ticks = niceTicks(max)
  const top = ticks[ticks.length - 1] || 1
  const slot = data.length ? innerW / data.length : 0
  const barW = Math.max(Math.min(slot - 2, 24), 1) // <= 24px, at least a 2px gap
  const y = (v) => pad.top + innerH - (v / top) * innerH
  // Label the first day, then every 7th day, so labels never collide.
  const labelEvery = 7

  // Rounded 4px top, square at the baseline.
  const barPath = (x, v) => {
    const h = (v / top) * innerH
    if (h <= 0) return ''
    const r = Math.min(4, barW / 2, h)
    const yTop = pad.top + innerH - h
    const base = pad.top + innerH
    return `M${x},${base} V${yTop + r} Q${x},${yTop} ${x + r},${yTop} H${x + barW - r} Q${x + barW},${yTop} ${x + barW},${yTop + r} V${base} Z`
  }

  const h = hover !== null ? data[hover] : null

  return (
    <div className="chart">
      <div className="chart-head">
        <h3>{label}</h3>
        <button className="adm-link-btn" onClick={() => setShowTable((v) => !v)}>
          {showTable ? 'Show chart' : 'Show as table'}
        </button>
      </div>

      {showTable ? (
        <div className="chart-table-wrap">
          <table className="chart-table">
            <thead><tr><th>Date</th><th>Applications</th></tr></thead>
            <tbody>
              {[...data].reverse().map((d) => (
                <tr key={d.date}><td>{formatDay(d.date, { weekday: 'short', month: 'short', day: 'numeric' })}</td><td>{d.count}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="chart-plot" ref={ref} onMouseLeave={() => setHover(null)}>
          {width > 0 && (
            <svg width={width} height={height} role="img" aria-label={`${label}. Highest: ${max} in a day.`}>
              {ticks.map((t) => (
                <g key={t}>
                  <line x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} className="chart-grid" />
                  <text x={pad.left - 8} y={y(t)} className="chart-tick" textAnchor="end" dominantBaseline="middle">{t}</text>
                </g>
              ))}
              {data.map((d, i) => {
                const x = pad.left + i * slot + (slot - barW) / 2
                return (
                  <g key={d.date}>
                    <path d={barPath(x, d.count)} className={'chart-bar' + (hover === i ? ' active' : '')} />
                    {((i % labelEvery === 0 && i < data.length - 4) || i === data.length - 1) && (
                      <text
                        x={i === data.length - 1 ? x + barW : x + barW / 2}
                        y={height - 6}
                        className="chart-tick"
                        textAnchor={i === data.length - 1 ? 'end' : 'middle'}
                      >
                        {i === data.length - 1 ? 'Today' : formatDay(d.date)}
                      </text>
                    )}
                    {/* Hit area: the whole column slot, taller than the bar. */}
                    <rect
                      x={pad.left + i * slot}
                      y={pad.top}
                      width={slot}
                      height={innerH}
                      fill="transparent"
                      onMouseEnter={() => setHover(i)}
                      onTouchStart={() => setHover(i)}
                    />
                  </g>
                )
              })}
            </svg>
          )}
          {h && (
            <div
              className="chart-tooltip"
              style={{
                left: Math.min(Math.max(pad.left + hover * slot + slot / 2, 70), width - 70),
                top: Math.max(y(h.count) - 8, 0),
              }}
            >
              <strong>{formatNumber(h.count)}</strong> {h.count === 1 ? 'application' : 'applications'}
              <span>{formatDay(h.date, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Ranked horizontal bars with the value at the tip. `rows`: [{ key, label, count }]
export function BarList({ title, rows, total, emptyText = 'No data yet.', onSelect }) {
  const max = Math.max(...rows.map((r) => r.count), 0)
  return (
    <div className="chart">
      <div className="chart-head"><h3>{title}</h3></div>
      {rows.length === 0 || max === 0 ? (
        <p className="adm-empty">{emptyText}</p>
      ) : (
        <ul className="barlist">
          {rows.map((r) => {
            const pct = total ? Math.round((r.count / total) * 100) : null
            const Tag = onSelect ? 'button' : 'div'
            return (
              <li key={r.key}>
                <Tag
                  className="barlist-row"
                  title={`${r.label}: ${formatNumber(r.count)}${pct !== null ? ` (${pct}%)` : ''}`}
                  {...(onSelect && { type: 'button', onClick: () => onSelect(r) })}
                >
                  <span className="barlist-label">{r.label}</span>
                  <span className="barlist-track">
                    <span className="barlist-bar" style={{ width: `calc(${r.count / max} * (100% - 3.5em))` }} />
                    <span className="barlist-value">{formatNumber(r.count)}</span>
                  </span>
                </Tag>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
