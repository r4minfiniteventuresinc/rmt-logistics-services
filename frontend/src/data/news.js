// News posts come from the backend (`${VITE_API_URL}/api/news`) and are written in the admin page.
// NEWS_ARTICLES (newsData.js) is shown instead when VITE_API_URL is not set or the backend cannot be reached.
import { useEffect, useState } from 'react'
import { NEWS_ARTICLES } from './newsData.js'

const API_URL = import.meta.env?.VITE_API_URL
const FALLBACK_IMAGE = '/hero-poster.png'
const CACHE_MS = 60_000

const fmt = (d, opts) => new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', ...opts }).format(d)

// Backend post -> the shape the News pages use (same as NEWS_ARTICLES).
function fromApi(p) {
  const d = new Date(p.publishedAt)
  return {
    slug: p.slug,
    title: p.title,
    tag: p.tag.toUpperCase(),
    date: fmt(d, { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase(),
    displayDate: fmt(d, { month: 'short', day: 'numeric', year: 'numeric' }),
    author: p.author,
    readTime: `${p.readMinutes} min read`,
    image: p.imageUrl ? `${API_URL}${p.imageUrl}` : FALLBACK_IMAGE,
    excerpt: p.excerpt,
    lead: p.lead,
    bodyIntro: p.intro,
    sections: p.sections,
  }
}

// One request shared by the News list and the article pages; reused for a minute.
let cache = null // { at, promise }
function loadNews() {
  if (!API_URL) return Promise.resolve(NEWS_ARTICLES)
  if (!cache || Date.now() - cache.at > CACHE_MS) {
    const promise = fetch(`${API_URL}/api/news`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((posts) => posts.map(fromApi))
      .catch(() => {
        cache = null // try again next time
        return NEWS_ARTICLES
      })
    cache = { at: Date.now(), promise }
  }
  return cache.promise
}

// Returns the list of articles, or null while loading.
export function useNews() {
  const [articles, setArticles] = useState(null)
  useEffect(() => {
    let alive = true
    loadNews().then((list) => alive && setArticles(list))
    return () => { alive = false }
  }, [])
  return articles
}

// Splits text on blank lines, so admins can write several paragraphs in one box.
export function paragraphs(text = '') {
  return text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
}
