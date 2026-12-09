import { CtaBand, PageHero, SectionHead } from '../components/Blocks.jsx'
import { SITE, STATS, VALUES } from '../data/content.js'
import whoWeAreImg from '../assets/about-who-we-are.jpg'
import whatWeDoImg from '../assets/about-what-we-do.jpg'
import './About.css'

export default function About() {
  return (
    <div className="about-page">
      <PageHero
        className="about-hero"
        eyebrow="About us"
        title="Our people. Your workforce partner."
      >
        Established in 2023, RMT Logistics Services is a Philippine manpower solutions provider focused on supporting the
        workforce requirements of the logistics and e-commerce industries.
      </PageHero>

      <section className="sec about-who-sec">
        <div className="wrap about-who-grid">
          <div className="about-who-media">
            <img
              src={whoWeAreImg}
              alt="RMT Logistics workforce team"
              className="about-who-img"
              loading="lazy"
            />
          </div>
          <div className="about-who-content">
            <SectionHead eyebrow="Who we are" title="More than filling vacancies." />
            <div className="copy">
              <p>
                Headquartered in Quezon City, we connect Filipino workers with employment opportunities while helping
                businesses recruit, deploy, and manage the people they need.
              </p>
              <p>
                Our approach goes beyond filling vacancies. We believe in building a dependable workforce through proper
                recruitment, employee support, operational coordination, and accountability.
              </p>
              <p>
                At RMT, our success is measured not only by the people we deploy, but also by the opportunities we create
                and the value we deliver to our business partners.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="band waybill top-line">
        <div className="wrap waybill-grid about-waybill-grid">
          <div className="wb"><div className="k">RMT by the numbers</div><div className="v">{STATS[0].v}</div><div className="n">Active workforce</div></div>
          <div className="wb"><div className="k">&nbsp;</div><div className="v">2023</div><div className="n">Established</div></div>
          <div className="wb"><div className="k">&nbsp;</div><div className="v">Nationwide</div><div className="n">Operations</div></div>
          <div className="wb"><div className="k">&nbsp;</div><div className="v wb-v-nowrap">Logistics &amp; E-Commerce</div><div className="n">Workforce specialization</div></div>
        </div>
      </div>

      <section className="band surface-band sec">
        <div className="wrap">
          <SectionHead eyebrow="Vision and mission" title="Where we are going, and why." />
          <div className="vm">
            <div>
              <h3>Vision</h3>
              <p className="big">To be the most trusted logistics manpower company of the leading e-commerce platforms.</p>
              <p>Creating more jobs and improving the lives of Filipino people.</p>
            </div>
            <div>
              <h3>Mission</h3>
              <p className="big">{SITE.mission}</p>
              <p>
                We connect Filipinos with meaningful employment opportunities and provide reliable workforce solutions that
                help our business partners succeed.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead center eyebrow="Core values" title="What we stand on." />
          <div className="values">
            {VALUES.map((v) => (
              <div className="value-card" key={v.title}>
                <div className="value-media">
                  <img src={v.image} alt={v.title} className="value-img" loading="lazy" />
                </div>
                <div className={`value-bar bar-${v.color}`} aria-hidden="true" />
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band surface-band sec about-what-sec">
        <div className="wrap about-what-grid">
          <div className="about-what-content">
            <SectionHead eyebrow="What we do" title="Workforce solutions that work for people and businesses.">
              RMT helps logistics and e-commerce businesses meet their workforce requirements through recruitment,
              deployment, employee management, and operational support. We focus on putting the right people in the right
              roles while supporting their performance and welfare throughout their employment.
            </SectionHead>
          </div>
          <div className="about-what-media">
            <img
              src={whatWeDoImg}
              alt="RMT Logistics warehouse and delivery fleet operations"
              className="about-what-img"
              loading="lazy"
            />
          </div>
        </div>
      </section>


      <CtaBand />
    </div>
  )
}
