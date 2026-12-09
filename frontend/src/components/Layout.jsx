import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, MapPin, Clock, Phone, Mail } from 'lucide-react'
import logo from '../assets/rmt-logo.png'
import logoWhite from '../assets/rmt-logo-white.png'
import watermarkLogo from '../assets/rmt-logo-watermark.png'
import { SERVICES, SITE } from '../data/content.js'
import './Layout.css'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function Nav() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [ddOpen, setDdOpen] = useState(false)
  const ddRef = useRef(null)
  const hoverTimeoutRef = useRef(null)
  const { pathname } = useLocation()

  // Close menus after navigating.
  useEffect(() => {
    setMenuOpen(false)
    setDdOpen(false)
  }, [pathname])

  // Close the dropdown on outside click or Escape.
  useEffect(() => {
    function onClick(e) {
      if (ddRef.current && !ddRef.current.contains(e.target)) {
        setDdOpen(false)
      }
    }
    function onKey(e) {
      if (e.key === 'Escape') setDdOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)
    }
  }, [])

  const handleMouseEnter = () => {
    if (window.matchMedia('(hover: hover) and (min-width: 981px)').matches) {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)
      setDdOpen(true)
    }
  }

  const handleMouseLeave = () => {
    if (window.matchMedia('(hover: hover) and (min-width: 981px)').matches) {
      hoverTimeoutRef.current = setTimeout(() => {
        setDdOpen(false)
      }, 150)
    }
  }

  const toggleDropdown = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDdOpen((v) => !v)
  }

  const servicesActive = pathname.startsWith('/services')

  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <Link className="logo-chip" to="/" aria-label="RMT Logistics Services, home">
          <img src={logo} alt="RMT Logistics Services" />
        </Link>

        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        <nav id="main-menu" className={'menu' + (menuOpen ? ' open' : '')} aria-label="Main">
          <ul className="nav-links">
            <li>
              <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/about" className={({ isActive }) => (isActive ? 'active' : '')}>
                About Us
              </NavLink>
            </li>
            <li
              className={'has-dd' + (ddOpen ? ' dd-open' : '')}
              ref={ddRef}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <div className="dd-row">
                <button
                  type="button"
                  className={'dd-toggle-btn' + (servicesActive ? ' active' : '')}
                  aria-expanded={ddOpen}
                  aria-haspopup="true"
                  aria-label="Our Services dropdown"
                  onClick={toggleDropdown}
                >
                  <span>Our Services</span>
                  <ChevronDown className="dd-chevron" size={14} aria-hidden="true" />
                </button>
              </div>
              <div className="dd-panel" role="menu" aria-label="Our Services">
                <ul className="dd-list">
                  {SERVICES.map((s) => (
                    <li key={s.slug} role="none">
                      <NavLink
                        to={`/services/${s.slug}`}
                        role="menuitem"
                        className={({ isActive }) => 'dd-link' + (isActive ? ' active' : '')}
                      >
                        {s.title}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
            <li>
              <NavLink to="/careers" className={({ isActive }) => (isActive ? 'active' : '')}>
                Careers
              </NavLink>
            </li>
            <li>
              <NavLink to="/news" className={({ isActive }) => (isActive ? 'active' : '')}>
                News &amp; Updates
              </NavLink>
            </li>
          </ul>

          <div className="nav-cta-wrapper nav-cta-mobile">
            <Link className="btn btn-orange btn-contact-nav" to="/contact">
              <span>Contact Us</span>
            </Link>
          </div>
        </nav>

        <div className="nav-cta-wrapper nav-cta-desktop">
          <Link className="btn btn-orange btn-contact-nav" to="/contact">
            <span>Contact Us</span>
          </Link>
        </div>
      </div>
    </header>
  )
}

// Hidden admin entrance: triple-click (or triple-tap) the footer logo.
// A single click still goes to the home page, after a short wait to see if more clicks follow.
const MULTI_CLICK_MS = 400

function useTripleClick(onTriple, onSingle) {
  const count = useRef(0)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  return {
    onClick: (e) => {
      // Let Cmd/Ctrl/Shift-click open the link in a new tab as usual.
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      clearTimeout(timer.current)
      count.current += 1
      if (count.current >= 3) {
        count.current = 0
        onTriple()
        return
      }
      timer.current = setTimeout(() => {
        count.current = 0
        onSingle()
      }, MULTI_CLICK_MS)
    },
  }
}

function Footer() {
  const [email, setEmail] = useState('')
  const navigate = useNavigate()
  const logoClicks = useTripleClick(
    () => navigate('/admin'),
    () => {
      navigate('/')
      window.scrollTo(0, 0)
    }
  )

  const handleContactSubmit = (e) => {
    e.preventDefault()
    if (email.trim()) {
      navigate(`/contact?email=${encodeURIComponent(email.trim())}`)
    } else {
      navigate('/contact')
    }
  }

  return (
    <footer className="site-footer">
      {/* Top Full-Width Orange CTA Band */}
      <div className="footer-cta-band">
        <div className="wrap footer-cta-inner">
          <h2 className="footer-cta-title">
            Let's move forward,<br />
            <em>together.</em>
          </h2>

          <form className="footer-cta-box" onSubmit={handleContactSubmit}>
            <input
              type="email"
              className="footer-cta-input"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Enter your email address"
            />
            <button type="submit" className="footer-cta-btn">
              Contact Our Team
            </button>
          </form>
        </div>
      </div>

      {/* Main Footer Body with subtle watermark spanning to bottom right */}
      <div className="footer-body-wrapper">
        <div className="footer-watermark" aria-hidden="true">
          <img src={watermarkLogo} alt="" />
        </div>

        <div className="wrap footer-grid">
          {/* Col 1: Logo & Mission Subtext */}
          <div className="footer-brand-col">
            <Link className="footer-logo" to="/" aria-label="RMT Logistics Services, home" {...logoClicks}>
              <img src={logo} alt="RMT Logistics Services" className="footer-logo-img" />
            </Link>
            <p className="footer-mission-sub">
              <span className="mission-part-1">Powering Logistics.</span>{' '}
              <span className="mission-part-2">Uplifting Lives.</span>
            </p>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="footer-nav-col">
            <ul className="footer-links footer-nav-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/careers">Careers</Link></li>
              <li><Link to="/news">News and Updates</Link></li>
              <li><Link to="/faq">FAQs</Link></li>
            </ul>
          </div>

          {/* Col 3: Services */}
          <div>
            <h4>Services</h4>
            <ul className="footer-links">
              {SERVICES.map((s) => (
                <li key={s.slug}>
                  <Link to={`/services/${s.slug}`}>{s.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Visit and reach us (preserved as requested) */}
          <div>
            <h4>Visit and reach us</h4>
            <div className="footer-contact-list">
              <div className="footer-contact-item">
                <MapPin size={17} className="footer-contact-icon" aria-hidden="true" />
                <span>{SITE.address}</span>
              </div>
              {/* <div className="footer-contact-item">
                <Clock size={17} className="footer-contact-icon" aria-hidden="true" />
                <span>{SITE.hours[0]}</span>
              </div> */}
              <div className="footer-contact-item">
                <Phone size={17} className="footer-contact-icon" aria-hidden="true" />
                <a href="tel:09683418004">{SITE.phone}</a>
              </div>
              {/* <div className="footer-contact-item">
                <Mail size={17} className="footer-contact-icon" aria-hidden="true" />
                <a href={`mailto:${SITE.email}`} className="footer-email-link">{SITE.email}</a>
              </div> */}
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Social Icons */}
        <div className="footer-bottom-wrap">
          <div className="wrap footer-bottom-inner">
            <p className="footer-copyright">
              © Copyright RMT Logistics Services 2026. All Rights Reserved.
            </p>
            <div className="footer-social-list" aria-label="Social media links">
              <a
                href={SITE.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="Facebook"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="Instagram"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </a>
              <a
                href="https://www.tiktok.com/@rmtlogisticservices"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="TikTok"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 3 15.68 6.34 6.34 0 0 0 9.35 22a6.34 6.34 0 0 0 6.34-6.34V8.42a8.28 8.28 0 0 0 4.89 1.6V6.69z" />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="LinkedIn"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.762 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default function Layout() {
  return (
    <>
      <ScrollToTop />
      <Nav />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
