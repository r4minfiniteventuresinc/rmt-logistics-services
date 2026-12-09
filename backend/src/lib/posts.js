// Shared helpers for news posts: input checking, slugs, and image clean-up.
import { Post, POST_TAGS, PostImage } from '../models/index.js'
import { badRequest, objectId, oneOf, text } from './validate.js'
import { config } from '../config.js'

const MAX_SECTIONS = 30

// "2026-11-15" is read as midnight Philippine time. A full ISO date/time is also accepted.
function postDate(value) {
  if (typeof value !== 'string' || !value.trim()) throw badRequest('publishedAt is required')
  const v = value.trim()
  const sign = config.utcOffsetHours >= 0 ? '+' : '-'
  const offset = `${sign}${String(Math.abs(config.utcOffsetHours)).padStart(2, '0')}:00`
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T00:00:00${offset}` : v)
  if (Number.isNaN(d.getTime())) throw badRequest('publishedAt must be a date like 2026-11-15')
  return d
}

function sections(value) {
  if (value === undefined || value === null) return []
  if (!Array.isArray(value)) throw badRequest('sections must be a list')
  if (value.length > MAX_SECTIONS) throw badRequest(`A post can have at most ${MAX_SECTIONS} sections`)
  return value
    .map((s, i) => {
      if (!s || typeof s !== 'object') throw badRequest(`Section ${i + 1} is invalid`)
      return {
        heading: text(s, 'heading', { required: false, max: 200 }) || '',
        text: text(s, 'text', { required: false, max: 10000 }) || '',
      }
    })
    .filter((s) => s.heading || s.text) // drop empty sections
}

async function imageRef(value) {
  if (value === null || value === '') return null
  const id = objectId(value, 'image')
  if (!(await PostImage.exists({ _id: id }))) throw badRequest('That image was not found. Please upload it again.')
  return id
}

// Reads a post from a request body. With `partial`, only the fields present are returned (for PATCH).
export async function readPost(body, { partial = false } = {}) {
  const b = body || {}
  const has = (k) => !partial || k in b
  const out = {}
  if (has('title')) out.title = text(b, 'title', { max: 200 })
  if (has('tag')) out.tag = oneOf(b.tag, POST_TAGS, 'tag')
  if (has('publishedAt')) out.publishedAt = postDate(b.publishedAt)
  if (has('excerpt')) out.excerpt = text(b, 'excerpt', { max: 400 })
  if (has('lead')) out.lead = text(b, 'lead', { required: false, max: 1000 }) || ''
  if (has('intro')) out.intro = text(b, 'intro', { required: false, max: 10000 }) || ''
  if (has('sections')) out.sections = sections(b.sections)
  if (has('image') && b.image !== undefined) out.image = await imageRef(b.image)
  if (has('isPublished')) out.isPublished = b.isPublished !== false
  return out
}

// "SOL Christmas Party 2026!" -> "sol-christmas-party-2026", plus "-2", "-3"... if that is taken.
export async function uniqueSlug(title) {
  const base =
    title
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80)
      .replace(/-+$/, '') || 'post'
  let slug = base
  for (let n = 2; await Post.exists({ slug }); n++) slug = `${base}-${n}`
  return slug
}

// Removes an image unless another post still uses it.
export async function deleteImageIfUnused(imageId) {
  if (!imageId) return
  if (await Post.exists({ image: imageId })) return
  await PostImage.deleteOne({ _id: imageId })
}

// Images uploaded more than a day ago that no post uses (e.g. the form was cancelled).
export async function deleteOrphanImages() {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000)
  const used = await Post.distinct('image', { image: { $ne: null } })
  await PostImage.deleteMany({ createdAt: { $lt: cutoff }, _id: { $nin: used } })
}
