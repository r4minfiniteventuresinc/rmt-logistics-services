// Writes dist/sitemap.xml at build time.
// News articles come from the backend (VITE_API_URL); if it can't be reached, the built-in
// articles in src/data/newsData.js are used so the build never fails.
// New News posts appear in the sitemap after the next frontend deploy.
import fs from 'node:fs'
import path from 'node:path'

const STATIC_PAGES = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/about', priority: '0.8', changefreq: 'monthly' },
  { path: '/services', priority: '0.9', changefreq: 'monthly' },
  { path: '/careers', priority: '0.9', changefreq: 'weekly' },
  { path: '/employers', priority: '0.8', changefreq: 'monthly' },
  { path: '/news', priority: '0.7', changefreq: 'weekly' },
  { path: '/faq', priority: '0.5', changefreq: 'monthly' },
  { path: '/contact', priority: '0.7', changefreq: 'yearly' },
]

// Slugs are read straight from the data files (importing them would pull in images).
function slugsIn(file) {
  const src = fs.readFileSync(file, 'utf8')
  return [...src.matchAll(/^\s*slug:\s*'([^']+)'/gm)].map((m) => m[1])
}

async function newsFromApi(apiUrl) {
  if (!apiUrl) return null
  try {
    const res = await fetch(`${apiUrl.replace(/\/+$/, '')}/api/news`, { signal: AbortSignal.timeout(15_000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const posts = await res.json()
    return posts.map((p) => ({ slug: p.slug, lastmod: (p.updatedAt || p.publishedAt || '').slice(0, 10) }))
  } catch (err) {
    console.warn(`[sitemap] Could not load news from ${apiUrl} (${err.message}); using built-in articles.`)
    return null
  }
}

const xmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export default function sitemap({ siteUrl, apiUrl }) {
  const root = process.cwd()
  let outDir = 'dist'
  return {
    name: 'rmt-sitemap',
    apply: 'build',
    configResolved(cfg) { outDir = cfg.build.outDir },
    async closeBundle() {
      const site = siteUrl.replace(/\/+$/, '')
      const services = slugsIn(path.join(root, 'src/data/content.js'))
      const news = (await newsFromApi(apiUrl)) ||
        slugsIn(path.join(root, 'src/data/newsData.js')).map((slug) => ({ slug }))

      const urls = [
        ...STATIC_PAGES,
        ...services.map((s) => ({ path: `/services/${s}`, priority: '0.8', changefreq: 'monthly' })),
        ...news.map((n) => ({ path: `/news/${n.slug}`, priority: '0.6', changefreq: 'monthly', lastmod: n.lastmod })),
      ]
      const body = urls.map((u) => [
        '  <url>',
        `    <loc>${xmlEscape(site + u.path)}</loc>`,
        u.lastmod ? `    <lastmod>${u.lastmod}</lastmod>` : null,
        `    <changefreq>${u.changefreq}</changefreq>`,
        `    <priority>${u.priority}</priority>`,
        '  </url>',
      ].filter(Boolean).join('\n')).join('\n')

      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
      fs.writeFileSync(path.join(root, outDir, 'sitemap.xml'), xml)
      console.log(`[sitemap] ${urls.length} pages (${news.length} news) -> ${outDir}/sitemap.xml`)
    },
  }
}
