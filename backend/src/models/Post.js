// News & Updates posts (company events, team activities, announcements, insights).
import mongoose from 'mongoose'
import { toJsonOptions } from './plugins.js'

export const POST_TAGS = ['Company Event', 'Team Activity', 'Company Update', 'Insight']

const sectionSchema = new mongoose.Schema(
  {
    heading: { type: String, trim: true, maxlength: 200, default: '' },
    text: { type: String, trim: true, maxlength: 10000, default: '' },
  },
  { _id: false }
)

const postSchema = new mongoose.Schema(
  {
    // Used in the link (/news/<slug>). Made from the title once and never changed,
    // so links already shared on Facebook keep working after an edit.
    slug: { type: String, required: true, unique: true, trim: true, maxlength: 100 },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    tag: { type: String, required: true, enum: POST_TAGS },
    // The date shown on the post. Admins can back-date or set it ahead.
    publishedAt: { type: Date, required: true, index: true },
    excerpt: { type: String, required: true, trim: true, maxlength: 400 }, // short summary on the cards
    lead: { type: String, trim: true, maxlength: 1000, default: '' }, // big first paragraph
    intro: { type: String, trim: true, maxlength: 10000, default: '' },
    sections: { type: [sectionSchema], default: [] },
    image: { type: mongoose.Schema.Types.ObjectId, ref: 'PostImage', default: null },
    author: { type: String, trim: true, maxlength: 120, default: 'RMT Logistics Services' },
    // false = draft: only visible in the admin.
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, toJSON: { ...toJsonOptions(), virtuals: true } }
)

// About 200 words a minute, rounded up.
postSchema.virtual('readMinutes').get(function () {
  const words = [this.title, this.lead, this.intro, ...(this.sections || []).flatMap((s) => [s.heading, s.text])]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
})

// Path of the cover image on this backend, e.g. "/api/news/images/<id>" (null when there is none).
postSchema.virtual('imageUrl').get(function () {
  return this.image ? `/api/news/images/${this.image}` : null
})

export const Post = mongoose.model('Post', postSchema)
