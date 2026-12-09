import { Link } from 'react-router-dom'
import { CtaBand, PageHero, SectionHead } from '../components/Blocks.jsx'
import { useNews } from '../data/news.js'
import heroImage from '../assets/hero-news.jpg'
import './News.css'

export default function News() {
  const articles = useNews()

  return (
    <div className="news-page">
      <PageHero
        eyebrow="News & Updates"
        title="Latest developments and company stories"
        className="photo-hero hero-tall"
        style={{ '--hero-image': `url(${heroImage})`, '--hero-position': 'right top', '--hero-position-mobile': '78% top' }}
      >
        Stay informed on RMT Logistics Services news, operational milestones, and industry perspectives on workforce
        solutions.
      </PageHero>

      <section className="sec">
        <div className="wrap">
          <SectionHead eyebrow="Press & Insights" title="What is happening at RMT" />

          {articles === null && <p className="news-status">Loading stories...</p>}
          {articles?.length === 0 && <p className="news-status">No stories yet. Check back soon.</p>}

          <div className="news-grid">
            {articles?.map((a) => (
              <Link
                to={`/news/${a.slug}`}
                className="news-card"
                key={a.slug}
                aria-label={`Read article: ${a.title}`}
              >
                <div className="news-card-media">
                  <img
                    src={a.image}
                    alt={a.title}
                    className="news-card-img"
                    loading="lazy"
                  />
                </div>
                <div className="news-card-body">
                  <div className="news-meta">
                    <span className="news-meta-date">{a.date}</span>
                    <span className="news-meta-sep">|</span>
                    <span className="news-meta-tag">{a.tag}</span>
                  </div>
                  <h3 className="news-card-title">{a.title}</h3>
                  <p className="news-card-excerpt">{a.excerpt}</p>
                  <span className="news-card-readmore">
                    Read Story &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Looking for a dependable logistics workforce partner?"
        text="Discover how RMT Logistics Services can support your operations with screened, dedicated manpower."
        label="Contact Our Team"
        to="/contact"
      />
    </div>
  )
}
