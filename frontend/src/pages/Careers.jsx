import { useState, useMemo, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Search, ChevronDown } from 'lucide-react'
import { CtaBand, PageHero, SectionHead } from '../components/Blocks.jsx'
import ApplyDialog from '../components/ApplyDialog.jsx'
import { JOB_CATEGORIES as CATEGORIES, JOB_LOCATIONS } from '../data/content.js'
import heroImage from '../assets/hero-careers.jpg'
import './Careers.css'

const LOCATIONS = ['All Locations', ...JOB_LOCATIONS]

// Jobs come from the backend (`${VITE_API_URL}/api/jobs`).
// FALLBACK_ROLES is shown when VITE_API_URL is not set or the backend cannot be reached.
const API_URL = import.meta.env?.VITE_API_URL

const FALLBACK_ROLES = [
  {
    id: 1,
    title: 'Delivery Riders',
    desc: 'Motorcycle couriers for express last-mile parcel distribution across Metro Manila and surrounding hubs.',
    categories: ['Rider – 2 Wheels', 'Flexi Rider'],
    location: 'Metro Manila',
    created: 6,
  },
  {
    id: 2,
    title: 'Four-Wheel Drivers',
    desc: 'Van and light truck drivers for mid-mile transfers, sorting center dispatch, and bulky item deliveries.',
    categories: ['Rider – 4 Wheels'],
    location: 'Metro Manila',
    created: 5,
  },
  {
    id: 3,
    title: 'Logistics Helpers',
    desc: 'Truck and warehouse assistants ensuring safe loading, unloading, route coordination, and physical parcel care.',
    categories: ['Walker'],
    location: 'Metro Manila',
    created: 4,
  },
  {
    id: 4,
    title: 'Sorting Personnel',
    desc: 'Hub operators managing inbound scanning, destination clustering, tagging, and rapid batch dispatch.',
    categories: ['Walker'],
    location: 'Quezon City',
    created: 3,
  },
  {
    id: 5,
    title: 'Backroom & Inventory Staff',
    desc: 'Inventory monitors, returns coordinators, and administrative logistics support for sorting facilities.',
    categories: ['Walker'],
    location: 'Quezon City',
    created: 2,
  },
  {
    id: 6,
    title: 'Hub Supervisors',
    desc: 'Field team leaders overseeing shift deployment, attendance, rider safety compliance, and KPI targets.',
    categories: ['Flexi Rider', 'Rider – 2 Wheels', 'Rider – 4 Wheels'],
    location: 'Metro Manila',
    created: 1,
  },
]

export default function Careers() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategories, setSelectedCategories] = useState([])
  const [selectedLocation, setSelectedLocation] = useState('All Locations')
  const [sortBy, setSortBy] = useState('Newest')

  const [roles, setRoles] = useState(FALLBACK_ROLES)
  // True once jobs have loaded from the backend; only then can people apply online.
  const [live, setLive] = useState(false)
  const [applyJob, setApplyJob] = useState(null)
  const closeApply = useCallback(() => setApplyJob(null), [])

  useEffect(() => {
    if (!API_URL) return
    const ctrl = new AbortController()
    fetch(`${API_URL}/api/jobs`, { signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Request failed')
        return res.json()
      })
      .then((jobs) => {
        setLive(true)
        setRoles(
          jobs.map((j) => ({
            ...j,
            created: Date.parse(j.createdAt),
          }))
        )
      })
      .catch(() => {
        /* keep the fallback list */
      })
    return () => ctrl.abort()
  }, [])

  const toggleCategory = (cat) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    )
  }

  const handleClearFilters = () => {
    setSearchQuery('')
    setSelectedCategories([])
    setSelectedLocation('All Locations')
    setSortBy('Newest')
  }

  const filteredRoles = useMemo(() => {
    return roles
      .filter((role) => {
        // Keyword Search
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase()
          const matchTitle = role.title.toLowerCase().includes(q)
          const matchDesc = role.desc.toLowerCase().includes(q)
          if (!matchTitle && !matchDesc) return false
        }
        // Category Filter
        if (selectedCategories.length > 0) {
          const matchCat = role.categories.some((c) => selectedCategories.includes(c))
          if (!matchCat) return false
        }
        // Location Filter
        if (selectedLocation !== 'All Locations') {
          if (role.location !== selectedLocation) return false
        }
        return true
      })
      .sort((a, b) => {
        if (sortBy === 'Newest') return b.created - a.created
        if (sortBy === 'Oldest') return a.created - b.created
        if (sortBy === 'A-Z') return a.title.localeCompare(b.title)
        if (sortBy === 'Z-A') return b.title.localeCompare(a.title)
        return 0
      })
  }, [roles, searchQuery, selectedCategories, selectedLocation, sortBy])

  const benefits = [
    { title: 'On-Time Payouts', text: 'Dependable and transparent compensation schedule with zero delays.' },
    { title: 'Statutory Benefits', text: 'Full guidance and assistance with SSS, PhilHealth, and Pag-IBIG contributions.' },
    { title: 'Fair Treatment', text: 'A supportive workforce culture where your daily effort is recognized and respected.' },
    { title: 'Continuous Work', text: 'Long-term client partnerships with leading e-commerce platforms ensuring steady deployment.' },
  ]

  return (
    <div className="careers-page">
      <PageHero
        eyebrow="Careers at RMT"
        title="Work that matters. Growth that lasts."
        className="photo-hero"
        style={{ '--hero-image': `url(${heroImage})`, '--hero-position': 'right top', '--hero-position-mobile': '58% top' }}
      >
        Be part of a workforce that moves the nation. We connect hardworking Filipinos with stable, dignified jobs in
        the fast-growing logistics and e-commerce industries.
      </PageHero>

      <section className="sec">
        <div className="wrap">
          <SectionHead eyebrow="Open Opportunities" title="Roles we are actively deploying for">
            Explore active openings across our logistics network. Walk-in applicants and online submissions are welcome.
          </SectionHead>

          <div className="careers-opportunities-layout">
            {/* Filters Sidebar */}
            <aside className="careers-filters-card">
              <h3>Filters</h3>

              <div className="filter-group">
                <div className="filter-group-title">Job Category</div>
                <div className="filter-checkbox-list">
                  {CATEGORIES.map((cat) => (
                    <label className="filter-checkbox-item" key={cat}>
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat)}
                        onChange={() => toggleCategory(cat)}
                      />
                      <span>{cat}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="filter-group">
                <div className="filter-group-title">Location</div>
                <div className="filter-select-wrap">
                  <select
                    className="filter-select"
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                  >
                    {LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="filter-select-chevron" />
                </div>
              </div>

              <button
                type="button"
                className="filter-clear-btn"
                onClick={handleClearFilters}
              >
                Clear Filters
              </button>
            </aside>

            {/* Main Roles Area */}
            <div className="careers-main-panel">
              {/* Search Bar */}
              <div className="roles-search-bar">
                <div className="roles-search-input-wrap">
                  <Search className="roles-search-icon" />
                  <input
                    type="text"
                    className="roles-search-input"
                    placeholder="Search for a role (e.g. rider, driver, helper)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  className="roles-search-btn"
                  onClick={() => {}}
                >
                  Search
                </button>
              </div>

              {/* Toolbar: Count & Sort */}
              <div className="roles-toolbar">
                <div className="roles-count">
                  {filteredRoles.length} {filteredRoles.length === 1 ? 'open role' : 'open roles'}
                </div>
                <div className="roles-sort-wrap">
                  <span>Sort by:</span>
                  <div className="roles-sort-select-wrap">
                    <select
                      className="roles-sort-select"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="Newest">Newest</option>
                      <option value="Oldest">Oldest</option>
                      <option value="A-Z">A-Z</option>
                      <option value="Z-A">Z-A</option>
                    </select>
                    <ChevronDown className="roles-sort-chevron" />
                  </div>
                </div>
              </div>

              {/* Roles Cards Grid */}
              {filteredRoles.length === 0 ? (
                <div className="roles-empty-state">
                  <h4>No open roles match your filters</h4>
                  <p>Try clearing your search or adjusting your selected categories and locations.</p>
                  <button
                    type="button"
                    className="filter-clear-btn roles-empty-reset"
                    onClick={handleClearFilters}
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="roles-grid">
                  {filteredRoles.map((r) => (
                    <div className="role-card" key={r.id}>
                      <h3>{r.title}</h3>
                      <p>{r.desc}</p>
                      <div>
                        {live ? (
                          <button className="btn btn-outline btn-sm" type="button" onClick={() => setApplyJob(r)}>
                            Apply for this role
                          </button>
                        ) : (
                          <Link className="btn btn-outline btn-sm" to="/contact">
                            Apply for this role
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="band surface-band sec">
        <div className="wrap">
          <SectionHead eyebrow="Why Choose RMT" title="What we offer our workforce">
            When you join RMT, you are more than a headcount — you are a valued partner in our collective growth.
          </SectionHead>

          <div className="benefits-grid">
            {benefits.map((b) => (
              <div className="benefit-item" key={b.title}>
                <h4>{b.title}</h4>
                <p>{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {applyJob && <ApplyDialog job={applyJob} onClose={closeApply} />}

      <CtaBand
        title="Ready to take your next step?"
        text="Visit our office or send us an application message. Our recruitment team is ready to guide you."
        label="Apply Now"
        to="/contact"
      />
    </div>
  )
}
