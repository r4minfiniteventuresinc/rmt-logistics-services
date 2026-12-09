import { Link } from 'react-router-dom'

// Dark band at the top of inner pages.
export function PageHero({ eyebrow, title, children, crumbs, className = '', style }) {
  return (
    <section className={`band page-hero ${className}`.trim()} style={style || undefined}>
      <div className="wrap">
        {crumbs && (
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <span key={c.label}>
                {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
                {i < crumbs.length - 1 && <span className="sep"> / </span>}
              </span>
            ))}
          </nav>
        )}
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {children && <div className="page-hero-sub">{children}</div>}
      </div>
    </section>
  )
}

export function SectionHead({ eyebrow, title, children, center, className = '' }) {
  const classes = ['sec-head', center && 'sec-head-center', className].filter(Boolean).join(' ')
  return (
    <div className={classes}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  )
}

// Orange call-to-action band now replaced by the unified footer CTA card in Layout.jsx.
export function CtaBand() {
  return null
}

export function RoleChips({ label = 'Roles we support', roles }) {
  return (
    <div className="roles">
      <span className="lbl">{label}</span>
      {roles.map((r) => (
        <span className="role" key={r}>{r}</span>
      ))}
    </div>
  )
}
