// News & Updates: write, edit, hide (draft) and delete the posts shown on the website's News page.
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ExternalLink, ImagePlus, Plus, Trash2 } from 'lucide-react'
import { API_URL, AuthError } from './api.js'

const POST_TAGS = ['Company Event', 'Team Activity', 'Company Update', 'Insight']
const MAX_WIDTH = 1600

// Date as YYYY-MM-DD in Philippine time (what the date picker uses).
const dayInManila = (d = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)

const showDate = (iso) =>
  new Date(iso).toLocaleDateString('en-PH', { timeZone: 'Asia/Manila', dateStyle: 'medium' })

const imageSrc = (url) => (url ? `${API_URL}${url}` : null)

const emptyPost = () => ({
  title: '',
  tag: POST_TAGS[0],
  publishedAt: dayInManila(),
  excerpt: '',
  lead: '',
  intro: '',
  sections: [],
  image: null,
  imageUrl: null,
  isPublished: true,
})

// Shrinks a photo to at most 1600px wide and saves it as JPEG, so uploads stay small (a few hundred KB).
async function shrinkImage(file) {
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error('This photo could not be read. Please use a JPG or PNG file.')
  }
  const scale = Math.min(1, MAX_WIDTH / bitmap.width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff' // transparent PNGs get a white background
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close?.()
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not prepare the photo.'))), 'image/jpeg', 0.85)
  )
}

function CoverPicker({ request, imageUrl, onChange }) {
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function pick(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const blob = await shrinkImage(file)
      const img = await request('/api/admin/news/images', { method: 'POST', body: blob })
      onChange({ image: img.id, imageUrl: img.url })
    } catch (err) {
      if (!(err instanceof AuthError)) setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="cover-picker">
      <span className="field-label">Cover photo</span>
      <div className={'cover-frame' + (imageUrl ? ' has-image' : '')}>
        {imageUrl ? (
          <img src={imageSrc(imageUrl)} alt="Cover preview" />
        ) : (
          <button type="button" className="cover-empty" onClick={() => input.current?.click()} disabled={busy}>
            <ImagePlus size={28} aria-hidden="true" />
            <span>{busy ? 'Uploading...' : 'Choose a photo'}</span>
            <small>JPG, PNG or WebP. Shown on the News page and at the top of the post.</small>
          </button>
        )}
      </div>
      {imageUrl && (
        <div className="adm-actions">
          <button type="button" className="adm-btn" onClick={() => input.current?.click()} disabled={busy}>
            {busy ? 'Uploading...' : 'Change photo'}
          </button>
          <button type="button" className="adm-btn adm-btn-danger" onClick={() => onChange({ image: null, imageUrl: null })} disabled={busy}>
            Remove
          </button>
        </div>
      )}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pick} />
      {error && <p className="adm-error" role="alert">{error}</p>}
    </div>
  )
}

function SectionsEditor({ sections, onChange }) {
  const update = (i, k, v) => onChange(sections.map((s, j) => (j === i ? { ...s, [k]: v } : s)))
  const move = (i, d) => {
    const next = [...sections]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }
  return (
    <fieldset className="sections-editor">
      <legend>Sections (optional)</legend>
      <p className="field-hint">Each section has its own heading, like "1. Celebrating a Year of Milestones".</p>
      {sections.map((s, i) => (
        <div className="section-card" key={i}>
          <div className="section-card-head">
            <strong>Section {i + 1}</strong>
            <div className="section-card-tools">
              <button type="button" className="adm-icon-btn sm" aria-label={`Move section ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                <ArrowUp size={16} aria-hidden="true" />
              </button>
              <button type="button" className="adm-icon-btn sm" aria-label={`Move section ${i + 1} down`} disabled={i === sections.length - 1} onClick={() => move(i, 1)}>
                <ArrowDown size={16} aria-hidden="true" />
              </button>
              <button type="button" className="adm-icon-btn sm danger" aria-label={`Remove section ${i + 1}`} onClick={() => onChange(sections.filter((_, j) => j !== i))}>
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
          <label>
            Heading
            <input maxLength={200} value={s.heading} onChange={(e) => update(i, 'heading', e.target.value)} />
          </label>
          <label>
            Text
            <textarea rows={4} maxLength={10000} value={s.text} onChange={(e) => update(i, 'text', e.target.value)} />
          </label>
        </div>
      ))}
      <button type="button" className="pill-btn" onClick={() => onChange([...sections, { heading: '', text: '' }])}>
        <Plus size={17} aria-hidden="true" /> Add section
      </button>
    </fieldset>
  )
}

function PostForm({ request, initial, onSave, onCancel }) {
  const [post, setPost] = useState(initial)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setPost((p) => ({ ...p, [k]: e.target.value }))
  const dirty = JSON.stringify(post) !== JSON.stringify(initial)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onSave(post)
    } catch (err) {
      if (err instanceof AuthError) return // already sent back to login
      setError(err.message)
      setBusy(false)
    }
  }

  function cancel() {
    if (dirty && !window.confirm('Leave without saving? Your changes will be lost.')) return
    onCancel()
  }

  return (
    <form className="panel adm-job-form adm-post-form" onSubmit={submit}>
      <h3>{initial.id ? 'Edit post' : 'New post'}</h3>
      <label>
        Title
        <input required maxLength={200} value={post.title} onChange={set('title')} placeholder="e.g. SOL Christmas Party 2026" />
      </label>
      <div className="form-row">
        <label>
          Category
          <select value={post.tag} onChange={set('tag')}>
            {POST_TAGS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label>
          Date
          <input type="date" required value={post.publishedAt} onChange={set('publishedAt')} />
        </label>
      </div>

      <CoverPicker request={request} imageUrl={post.imageUrl} onChange={(img) => setPost((p) => ({ ...p, ...img }))} />

      <label>
        Summary
        <span className="field-hint">One or two sentences shown on the News page card.</span>
        <textarea required rows={2} maxLength={400} value={post.excerpt} onChange={set('excerpt')} />
      </label>
      <label>
        Opening line (optional)
        <span className="field-hint">Shown in larger text at the top of the post.</span>
        <textarea rows={2} maxLength={1000} value={post.lead} onChange={set('lead')} />
      </label>
      <label>
        Main text (optional)
        <span className="field-hint">Leave a blank line between paragraphs.</span>
        <textarea rows={6} maxLength={10000} value={post.intro} onChange={set('intro')} />
      </label>

      <SectionsEditor sections={post.sections} onChange={(sections) => setPost((p) => ({ ...p, sections }))} />

      <label className="adm-check">
        <input type="checkbox" checked={post.isPublished} onChange={(e) => setPost((p) => ({ ...p, isPublished: e.target.checked }))} />
        Show on the website (untick to save as a draft)
      </label>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <div className="adm-actions">
        <button className="pill-btn dark" type="submit" disabled={busy}>
          {busy ? 'Saving...' : post.isPublished ? 'Save and publish' : 'Save draft'}
        </button>
        <button className="pill-btn" type="button" onClick={cancel}>Cancel</button>
      </div>
    </form>
  )
}

export default function Posts({ request }) {
  const [posts, setPosts] = useState(null)
  const [editing, setEditing] = useState(null) // null | post form values
  const [error, setError] = useState('')

  const load = useCallback(() => request('/api/admin/news').then(setPosts).catch((e) => setError(e.message)), [request])
  useEffect(() => { load() }, [load])

  function edit(p) {
    setEditing({
      id: p.id,
      title: p.title,
      tag: p.tag,
      publishedAt: dayInManila(new Date(p.publishedAt)),
      excerpt: p.excerpt,
      lead: p.lead,
      intro: p.intro,
      sections: p.sections.map(({ heading, text }) => ({ heading, text })),
      image: p.image,
      imageUrl: p.imageUrl,
      isPublished: p.isPublished,
    })
  }

  async function save(p) {
    const body = {
      title: p.title,
      tag: p.tag,
      publishedAt: p.publishedAt,
      excerpt: p.excerpt,
      lead: p.lead,
      intro: p.intro,
      sections: p.sections,
      image: p.image,
      isPublished: p.isPublished,
    }
    if (p.id) await request(`/api/admin/news/${p.id}`, { method: 'PATCH', body })
    else await request('/api/admin/news', { method: 'POST', body })
    setEditing(null)
    load()
  }

  async function togglePublished(p) {
    setError('')
    try {
      await request(`/api/admin/news/${p.id}`, { method: 'PATCH', body: { isPublished: !p.isPublished } })
      load()
    } catch (e) { setError(e.message) }
  }

  async function remove(p) {
    if (!window.confirm(`Delete "${p.title}"? This cannot be undone.\n\nTip: use "Hide" instead to just take it off the website.`)) return
    setError('')
    try {
      await request(`/api/admin/news/${p.id}`, { method: 'DELETE' })
      load()
    } catch (e) { setError(e.message) }
  }

  if (editing) {
    return <PostForm request={request} initial={editing} onSave={save} onCancel={() => setEditing(null)} />
  }

  const published = posts?.filter((p) => p.isPublished).length ?? 0
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>All posts</h2>
          <p>{posts ? `${published} on the website, ${posts.length - published} draft(s)` : 'Loading...'}</p>
        </div>
        <button className="pill-btn dark" onClick={() => setEditing(emptyPost())}>
          <Plus size={17} aria-hidden="true" /> New post
        </button>
      </div>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <div className="adm-list">
        {posts?.length === 0 && <p className="adm-empty">No posts yet. Click "New post" to write the first one.</p>}
        {posts?.map((p) => (
          <div className={'item adm-post' + (p.isPublished ? '' : ' is-closed')} key={p.id}>
            <div className="post-thumb">
              {p.imageUrl ? <img src={imageSrc(p.imageUrl)} alt="" loading="lazy" /> : <ImagePlus size={22} aria-hidden="true" />}
            </div>
            <div className="adm-job-main">
              <div className="adm-job-head">
                <span className="post-tag">{p.tag}</span>
                <span className={'adm-badge ' + (p.isPublished ? 'open' : 'closed')}>{p.isPublished ? 'Published' : 'Draft'}</span>
              </div>
              <h3>{p.title}</h3>
              <p className="adm-meta">{showDate(p.publishedAt)} · {p.readMinutes} min read</p>
            </div>
            <div className="adm-actions">
              <button className="adm-btn" onClick={() => edit(p)}>Edit</button>
              <button className="adm-btn" onClick={() => togglePublished(p)}>{p.isPublished ? 'Hide' : 'Publish'}</button>
              {p.isPublished && (
                <a className="adm-btn" href={`/news/${p.slug}`} target="_blank" rel="noreferrer" aria-label={`View "${p.title}" on the website`}>
                  View <ExternalLink size={14} aria-hidden="true" />
                </a>
              )}
              <button className="adm-btn adm-btn-danger" onClick={() => remove(p)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
