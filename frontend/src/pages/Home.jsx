import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Play } from 'lucide-react'
import { Cube } from '../components/Art.jsx'
import { CtaBand, RoleChips, SectionHead } from '../components/Blocks.jsx'
import StoryDialog from '../components/StoryDialog.jsx'
import { CONNECT, RIDER_STORIES, ROLES, SERVICES, SITE, STATS } from '../data/content.js'
import heroVideo from '../assets/hero-loop.mp4'
import heroPoster from '../assets/hero-poster.png'
import './Home.css'

export default function Home() {
  const [story, setStory] = useState(null) // the Kwentong RMT video that is open

  return (
    <div className="home-page">
      <section className="band hero hero-with-video" aria-label="Hero Section">
        {/* Background 8-second video loop */}
        <div className="hero-video-bg">
          <video
            className="hero-video"
            autoPlay
            loop
            muted
            playsInline
            poster={heroPoster}
            aria-hidden="true"
          >
            <source src={heroVideo} type="video/mp4" />
            <source src="/hero-loop.mp4" type="video/mp4" />
          </video>
        </div>

        {/* Subtle cinematic gradient overlay behind text */}
        <div className="hero-overlay" aria-hidden="true" />

        <div className="wrap hero-grid">
          <div className="hero-content">
            <p className="eyebrow">{SITE.statement}</p>
            <h1>
              Angat ang Tao. <span>Panalo ang Negosyo.</span>
            </h1>
            <p className="hero-sub">
              At RMT Logistics Services, we connect Filipinos with meaningful job opportunities and help businesses
              succeed through reliable, scalable workforce solutions.
            </p>
            <div className="actions hero-actions">
              <Link className="hero-btn hero-btn-primary" to="/careers">Find a Job</Link>
              <Link className="hero-btn hero-btn-secondary" to="/services">Workforce Solutions</Link>
            </div>
          </div>
        </div>
      </section>

      <div className="band waybill">
        <div className="wrap waybill-grid">
          {STATS.map((s) => (
            <div className="wb" key={s.k}>
              <div className="k">{s.k}</div>
              <div className="v">{s.v}</div>
              <div className="n">{s.n}</div>
            </div>
          ))}
        </div>
      </div>

      <section className="sec">
        <div className="wrap">
          <p className="eyebrow who-eyebrow">Who we are</p>
          <div className="who">
            <h2 className="who-heading">
              People First. <br />
              <span className="text-orange">Business Forward.</span>
            </h2>
            <div className="copy">
              <p>
                RMT Logistics Services is a Philippine manpower and logistics workforce solutions provider established
                in 2023, with its head office in Quezon City.
              </p>
              <p>
                We specialize in recruiting, deploying, and managing workers who support logistics and e-commerce
                operations, including <strong>riders, drivers, helpers, and backroom and sorting personnel.</strong>
              </p>
              <p>
                We believe that when people are given the right opportunities and support, businesses perform better and
                everyone moves forward.
              </p>
              <div><Link className="btn btn-dark" to="/about">Learn More</Link></div>
            </div>
          </div>
          <div className="connect">
            {CONNECT.map((c) => (
              <div className="connect-card" key={c.title}>
                {c.image && (
                  <div className={`connect-media connect-media-${c.color}`}>
                    <img src={c.image} alt={c.title} className="connect-img" loading="lazy" />
                    <div className={`connect-overlay bg-${c.color}`} />
                  </div>
                )}
                <div className="connect-body">
                  <span className={'tag bg-' + c.color} />
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band surface-band sec">
        <div className="wrap">
          <SectionHead
            center
            eyebrow="Our services"
            title={
              <>
                The right people. <br />
                <span className="text-orange">The workforce you need.</span>
              </>
            }
          >
            From recruitment and deployment to day-to-day workforce management, we help businesses build reliable teams
            that keep their operations running.
          </SectionHead>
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

      <div className="band split">
        <section className="pane pane-jobs">
          <p className="kicker">For job seekers</p>
          <h2>Desenteng Trabaho. Buhay na Asensado.</h2>
          <p>
            Your next opportunity starts here. Whether you're looking for your first job or your next career opportunity,
            RMT connects you with work in the logistics and e-commerce industry.
          </p>
          <Link className="btn btn-dark" to="/careers">Find a Job</Link>
        </section>
        <section className="pane pane-emp">
          <p className="kicker">For employers</p>
          <h2>Maaasahang Tao. Mas Matatag na Negosyo.</h2>
          <p>
            Your operations depend on people. We're here to help you find and manage the right workforce for your
            logistics and e-commerce business.
          </p>
          <Link className="btn btn-orange" to="/employers">Partner with Us</Link>
        </section>
      </div>

      <section className="sec">
        <div className="wrap">
          <SectionHead
            center
            className="sec-head-wide"
            eyebrow="Industries and clients"
            title={
              <>
                Supporting the businesses that <br />
                keep the <span className="text-orange">economy moving.</span>
              </>
            }
          >
            We provide workforce solutions for logistics and e-commerce operations, supporting businesses that depend on
            reliable people and consistent performance.
          </SectionHead>

          <div className="industries-banner">
            <img
              src="https://res.cloudinary.com/uoueul6i/image/upload/e_trim/v1793759785/R4MWebDesign-image35-W2PhK.png"
              alt="Supporting the businesses that keep the economy moving"
              className="industries-banner-img"
              loading="lazy"
            />
          </div>

          <div className="clients-grid">
            <div className="client-card">
              <div className="client-info">
                <h3 className="client-name">SPX Express</h3>
                <p className="client-status">Logistics operations supported</p>
              </div>
              <svg className="client-swoosh" viewBox="0 0 220 100" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id="spx-gradient" x1="0%" y1="80%" x2="100%" y2="20%">
                    <stop offset="0%" stopColor="#f58220" />
                    <stop offset="60%" stopColor="#eb6314" />
                    <stop offset="100%" stopColor="#d94b08" />
                  </linearGradient>
                </defs>
                <path d="M 0 100 C 80 100, 140 85, 220 52 L 220 100 Z" fill="url(#spx-gradient)" />
              </svg>
            </div>
            <div className="client-card">
              <div className="client-info">
                <h3 className="client-name">Others</h3>
                <p className="client-status">Logistics operations supported</p>
              </div>
              <svg className="client-swoosh" viewBox="0 0 220 100" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id="others-gradient" x1="0%" y1="80%" x2="100%" y2="20%">
                    <stop offset="0%" stopColor="#d6453f" />
                    <stop offset="60%" stopColor="#b42d30" />
                    <stop offset="100%" stopColor="#8f2226" />
                  </linearGradient>
                </defs>
                <path d="M 0 100 C 80 100, 140 85, 220 52 L 220 100 Z" fill="url(#others-gradient)" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      <section className="band surface-band sec">
        <div className="wrap">
          <SectionHead
            center
            eyebrow="Testimonials"
            className="testimonials-head"
            title={
              <>
                <span className="text-black">Real people.</span>{' '}
                <span className="text-red">Real opportunities.</span>{' '}
                <span className="text-orange">Real results.</span>
              </>
            }
          >
            Behind every delivery is a story of hard work, hope, and determination. Through <strong>Kwentong RMT</strong>, discover the inspiring journeys of our riders and the milestones they've achieved along the way.
          </SectionHead>
          <div className="stories">
            {RIDER_STORIES.map((s) => (
              <article className="story" key={s.driveId}>
                <button type="button" className="story-video" onClick={() => setStory(s)} aria-label={`Play ${s.name}'s story`}>
                  <img src={s.image} alt="" loading="lazy" />
                  <span className="story-play" aria-hidden="true"><Play size={26} fill="currentColor" /></span>
                </button>
                <div className="story-body">
                  <h3>{s.name}</h3>
                  <p className="story-meta">{s.role} · {s.hub}</p>
                  <p className="story-text">{s.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
      {story && <StoryDialog story={story} onClose={() => setStory(null)} />}
    </div>
  )
}
