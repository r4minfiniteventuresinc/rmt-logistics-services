import { Link, useParams } from 'react-router-dom'
import { Cube } from '../components/Art.jsx'
import { CtaBand, PageHero, RoleChips } from '../components/Blocks.jsx'
import { ROLES, SERVICES } from '../data/content.js'
import NotFound from './NotFound.jsx'
import './ServiceDetail.css'

export default function ServiceDetail() {
  const { slug } = useParams()
  const service = SERVICES.find((s) => s.slug === slug)
  if (!service) return <NotFound />

  const others = SERVICES.filter((s) => s.slug !== slug)

  return (
    <div className={`service-detail-page service-detail-${service.slug}`}>
      <PageHero
        className={`service-hero service-hero-${service.slug} ${service.slug === 'manpower-outsourcing' ? 'manpower-hero' : ''}`}
        eyebrow="Our services"
        title={service.title}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Services', to: '/services' }, { label: service.title }]}
      >
        {service.lead}
      </PageHero>

      <section className="sec">
        <div className="wrap detail">
          <div className="copy">
            <p className="detail-lead">{service.short}</p>
            <RoleChips roles={ROLES} />
          </div>
          <aside className="included">
            <h3>What's included</h3>
            <ul>
              {service.includes.map((i) => (
                <li key={i}>
                  <Cube color={service.color} size={16} />
                  <span>{i}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      <section className="band surface-band sec">
        <div className="wrap">
          <h2 className="mini-h">Other services</h2>
          <div className="svc-grid three">
            {others.map((s) => (
              <article className="svc" key={s.slug}>
                <Cube color={s.color} size={24} />
                <h3>{s.title}</h3>
                <Link className="more" to={`/services/${s.slug}`}>Learn more</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title={`Need ${service.title.toLowerCase()}?`} text="Tell us what your operation needs. Our team will discuss your workforce requirements and coordinate the next steps." label="Request a Quote" />
    </div>
  )
}
