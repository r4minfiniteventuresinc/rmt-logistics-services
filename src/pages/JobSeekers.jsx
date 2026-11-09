import { Link } from 'react-router-dom'
import { CtaBand, PageHero, RoleChips, SectionHead } from '../components/Blocks.jsx'
import { CONNECT, ROLES } from '../data/content.js'
import './JobSeekers.css'

export default function JobSeekers() {
  return (
    <div className="job-seekers-page">
      <PageHero eyebrow="For job seekers" title="Desenteng Trabaho. Buhay na Asensado.">
        Your next opportunity starts here. Whether you're looking for your first job or your next career opportunity, RMT
        connects you with work in the logistics and e-commerce industry.
      </PageHero>

      <section className="sec">
        <div className="wrap who">
          <SectionHead eyebrow="Work with RMT" title="A workforce where your hard work matters." />
          <div className="copy">
            <p>Be part of a workforce where your hard work matters and your growth is important.</p>
            <p>
              We help Filipino job seekers discover employment opportunities that match their skills and qualifications.
              Our team will guide you through the application and recruitment process.
            </p>
            <div className="actions">
              <Link className="btn btn-orange" to="/contact">Find a Job</Link>
              <Link className="btn btn-outline" to="/faq">Read the FAQ</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="band surface-band sec">
        <div className="wrap">
          <SectionHead eyebrow="Roles" title="Jobs in logistics and e-commerce." />
          <RoleChips label="We hire for" roles={ROLES} />
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead eyebrow="How we connect" title="Connecting people. Growing businesses." />
          <div className="connect">
            {CONNECT.map((c) => (
              <div key={c.title}>
                <span className={'tag bg-' + c.color} />
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title="Ready to apply?" text="Contact our recruitment team through our official channels. We will guide you through the next steps." label="Find a Job" />
    </div>
  )
}
