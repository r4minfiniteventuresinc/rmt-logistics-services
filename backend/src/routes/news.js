// Public: published News & Updates posts and their cover images.
import { Router } from 'express'
import { Post, PostImage } from '../models/index.js'
import { notFound, objectId } from '../lib/validate.js'

const router = Router()

router.get('/', async (_req, res) => {
  res.json(await Post.find({ isPublished: true }).sort({ publishedAt: -1, createdAt: -1 }))
})

// Image ids never change (a new upload gets a new id), so browsers may cache them for a year.
router.get('/images/:id', async (req, res) => {
  const img = await PostImage.findById(objectId(req.params.id))
  if (!img) throw notFound('Image not found')
  res.set({
    'Content-Type': img.contentType,
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Cross-Origin-Resource-Policy': 'cross-origin',
  })
  res.send(img.data)
})

router.get('/:slug', async (req, res) => {
  const post = await Post.findOne({ slug: String(req.params.slug).toLowerCase(), isPublished: true })
  if (!post) throw notFound('Post not found')
  res.json(post)
})

export default router
