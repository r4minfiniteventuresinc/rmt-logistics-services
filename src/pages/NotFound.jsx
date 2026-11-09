import { Link } from 'react-router-dom'
import { PageHero } from '../components/Blocks.jsx'
import './NotFound.css'

export default function NotFound() {
  return (
    <div className="not-found-page">
      <PageHero eyebrow="Page not found" title="We could not find that page.">
        The link may be old or mistyped.
      </PageHero>
      <section className="sec">
        <div className="wrap actions">
          <Link className="btn btn-orange" to="/">Back to Home</Link>
          <Link className="btn btn-outline" to="/services">See our services</Link>
        </div>
      </section>
    </div>
  )
}
