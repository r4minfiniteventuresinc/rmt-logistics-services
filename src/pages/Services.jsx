import { Link } from 'react-router-dom'
import { Cube } from '../components/Art.jsx'
import { CtaBand, PageHero, RoleChips } from '../components/Blocks.jsx'
import { ROLES, SERVICES } from '../data/content.js'
import './Services.css'

export default function Services() {
  return (
    <div className="services-page">
      <PageHero eyebrow="Our services" title="Reliable people. Reliable operations.">
        Every business needs the right people to operate effectively. RMT provides workforce solutions designed to support
        daily operations, changing business requirements, and long-term growth.
      </PageHero>

      <section className="sec">
        <div className="wrap">
          <div className="svc-grid">
            {SERVICES.map((s) => (
              <article className="svc" key={s.slug}>
                <Cube color={s.color} size={28} />
                <h3>{s.title}</h3>
                <p>{s.short}</p>
                <Link className="more" to={`/services/${s.slug}`}>Learn more</Link>
              </article>
            ))}
          </div>
          <RoleChips roles={ROLES} />
        </div>
      </section>

      <CtaBand />
    </div>
  )
}
