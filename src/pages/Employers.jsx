import { Link } from 'react-router-dom'
import { Cube } from '../components/Art.jsx'
import { CtaBand, PageHero, RoleChips, SectionHead } from '../components/Blocks.jsx'
import { ROLES, SERVICES } from '../data/content.js'
import './Employers.css'

export default function Employers() {
  return (
    <div className="employers-page">
      <PageHero eyebrow="For employers" title="Maaasahang Tao. Mas Matatag na Negosyo.">
        Your operations depend on people. We're here to help you find and manage the right workforce.
      </PageHero>

      <section className="sec">
        <div className="wrap who">
          <SectionHead eyebrow="Partner with RMT" title="Workforce solutions built for logistics and e-commerce." />
          <div className="copy">
            <p>
              RMT provides recruitment, deployment, and workforce management solutions tailored to the needs of logistics
              and e-commerce businesses.
            </p>
            <p>
              From day-to-day operations to peak-season requirements, we help you maintain workforce availability,
              productivity, and operational continuity.
            </p>
            <div className="actions">
              <Link className="btn btn-orange" to="/contact">Partner with Us</Link>
              <Link className="btn btn-outline" to="/services">All services</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="band surface-band sec">
        <div className="wrap">
          <SectionHead eyebrow="How we help" title="Choose what your operation needs." />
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
