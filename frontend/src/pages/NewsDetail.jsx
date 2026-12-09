import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Copy } from 'lucide-react'
import { paragraphs, useNews } from '../data/news.js'
import NotFound from './NotFound.jsx'
import logoAvatar from '../assets/rmt-logo.png'
import './NewsDetail.css'

export default function NewsDetail() {
  const { slug } = useParams()
  const [copied, setCopied] = useState(false)
  const articles = useNews()

  if (articles === null) return <div className="news-detail-page news-detail-loading" aria-busy="true" />

  const article = articles.find((a) => a.slug === slug)
  if (!article) return <NotFound />

  const otherArticles = articles.filter((a) => a.slug !== slug).slice(0, 4)

  const handleCopyLink = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    }
  }

  const encodedUrl = encodeURIComponent(window.location.href)
  const encodedTitle = encodeURIComponent(article.title)

  return (
    <article className="news-detail-page">
      <div className="wrap news-detail-wrap">
        {/* Breadcrumb / Back Link */}
        <div className="news-detail-topbar">
          <Link to="/news" className="news-back-link">
            <ArrowLeft size={16} />
            <span>Back to Press &amp; Insights</span>
          </Link>
          <div className="news-breadcrumbs">
            <Link to="/">Home</Link>
            <span className="crumb-sep">/</span>
            <Link to="/news">Press &amp; Insights</Link>
            <span className="crumb-sep">/</span>
            <span className="crumb-current">{article.tag}</span>
          </div>
        </div>

        {/* Hero Featured Image Banner */}
        <div className="news-detail-hero-frame">
          <img
            src={article.image}
            alt={article.title}
            className="news-detail-hero-img"
          />
        </div>

        {/* 2-Column Article Grid */}
        <div className="news-detail-grid">
          {/* Main Story Column (Left) */}
          <main className="news-detail-main">
            {/* Category Pill */}
            <div className="news-detail-badge-wrap">
              <span className="news-detail-badge">{article.tag}</span>
            </div>

            {/* Title */}
            <h1 className="news-detail-title">{article.title}</h1>

            {/* Author & Date Meta */}
            <div className="news-detail-meta-row">
              <div className="news-detail-author">
                <div className="news-author-avatar">
                  <img src={logoAvatar} alt="RMT Logistics" />
                </div>
                <div className="news-author-info">
                  <span className="news-author-by">By</span>
                  <span className="news-author-name">{article.author}</span>
                </div>
              </div>

              <div className="news-detail-meta-right">
                <time className="news-detail-date">{article.displayDate}</time>
                <span className="news-meta-dot">•</span>
                <span className="news-detail-readtime">{article.readTime}</span>
              </div>
            </div>

            {/* Lead Paragraph */}
            {article.lead && (
              <p className="news-detail-lead">{article.lead}</p>
            )}

            {/* Body Intro */}
            {paragraphs(article.bodyIntro).map((p, i) => (
              <p className="news-detail-body-intro" key={i}>{p}</p>
            ))}

            {/* Structured Sections */}
            {article.sections && article.sections.length > 0 && (
              <div className="news-detail-sections">
                {article.sections.map((sec, index) => (
                  <section className="news-section-block" key={index}>
                    {sec.heading && <h2 className="news-section-title">{sec.heading}</h2>}
                    {paragraphs(sec.text).map((p, i) => (
                      <p className="news-section-text" key={i}>{p}</p>
                    ))}
                  </section>
                ))}
              </div>
            )}
          </main>

          {/* Sidebar Column (Right) */}
          <aside className="news-detail-sidebar">
            {/* Related News & Updates Card (Replacing newsletter box per user instructions) */}
            {otherArticles.length > 0 && <div className="news-sidebar-card">
              <div className="news-sidebar-card-header">
                <h3 className="news-sidebar-title">Other News &amp; Updates</h3>
                <p className="news-sidebar-subtitle">
                  Discover recent stories, announcements, and events from RMT.
                </p>
              </div>

              <div className="news-sidebar-list">
                {otherArticles.map((item) => (
                  <Link
                    to={`/news/${item.slug}`}
                    key={item.slug}
                    className="sidebar-article-item"
                  >
                    <div className="sidebar-article-thumb-wrap">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="sidebar-article-thumb"
                        loading="lazy"
                      />
                    </div>
                    <div className="sidebar-article-info">
                      <div className="sidebar-article-meta">
                        <span className="sidebar-article-tag">{item.tag}</span>
                        <span className="sidebar-article-sep">•</span>
                        <span className="sidebar-article-date">{item.date}</span>
                      </div>
                      <h4 className="sidebar-article-name">{item.title}</h4>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="news-sidebar-footer">
                <Link to="/news" className="sidebar-all-news-link">
                  <span>Browse all press &amp; insights</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>}

            {/* Share This Article Section */}
            <div className="news-share-box">
              <h4 className="news-share-heading">Share this article</h4>
              <div className="news-share-links">
                {/* X (formerly Twitter) */}
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="news-share-btn"
                  title="Share on X"
                  aria-label="Share on X (formerly Twitter)"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>

                {/* LinkedIn */}
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="news-share-btn"
                  title="Share on LinkedIn"
                  aria-label="Share on LinkedIn"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                  </svg>
                </a>

                {/* Facebook */}
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="news-share-btn"
                  title="Share on Facebook"
                  aria-label="Share on Facebook"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>

                {/* Copy Link Button */}
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`news-share-btn news-share-copy-btn ${copied ? 'copied' : ''}`}
                  title={copied ? 'Link Copied!' : 'Copy article link'}
                  aria-label="Copy article link"
                >
                  {copied ? <Check size={15} color="#16a34a" /> : <Copy size={15} />}
                  {copied && <span className="copy-tooltip">Copied!</span>}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </article>
  )
}
