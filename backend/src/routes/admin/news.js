// Admin: write, edit, hide (draft) and delete News & Updates posts, and upload cover images.
import express, { Router } from 'express'
import { IMAGE_TYPES, MAX_IMAGE_BYTES, Post, PostImage } from '../../models/index.js'
import { badRequest, notFound, objectId } from '../../lib/validate.js'
import { deleteImageIfUnused, deleteOrphanImages, readPost, uniqueSlug } from '../../lib/posts.js'

const router = Router()

// All posts, drafts included, newest first.
router.get('/', async (_req, res) => {
  res.json(await Post.find().sort({ publishedAt: -1, createdAt: -1 }))
})

router.post('/', async (req, res) => {
  const data = await readPost(req.body)
  const post = await Post.create({ ...data, slug: await uniqueSlug(data.title) })
  res.status(201).json(post)
})

// Partial update: send only the fields to change. `{ "isPublished": false }` hides a post from the site.
router.patch('/:id', async (req, res) => {
  const post = await Post.findById(objectId(req.params.id))
  if (!post) throw notFound('Post not found')
  const oldImage = post.image
  post.set(await readPost(req.body, { partial: true }))
  await post.save()
  if (oldImage && String(oldImage) !== String(post.image)) await deleteImageIfUnused(oldImage)
  res.json(post)
})

router.delete('/:id', async (req, res) => {
  const post = await Post.findByIdAndDelete(objectId(req.params.id))
  if (!post) throw notFound('Post not found')
  await deleteImageIfUnused(post.image)
  res.status(204).end()
})

// Upload a cover image: send the file itself as the body, with its Content-Type (image/jpeg, png or webp).
// Returns { id, url }; put the id in the post's `image` field when saving.
const MAGIC = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/png': (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  'image/webp': (b) => b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP',
}

router.post('/images', express.raw({ type: IMAGE_TYPES, limit: MAX_IMAGE_BYTES }), async (req, res) => {
  const type = req.get('content-type')?.split(';')[0].trim().toLowerCase()
  const data = req.body
  if (!IMAGE_TYPES.includes(type) || !Buffer.isBuffer(data) || data.length === 0) {
    throw badRequest('Upload a JPG, PNG or WebP image')
  }
  if (!MAGIC[type](data)) throw badRequest('That file is not a valid image')

  await deleteOrphanImages()
  const img = await PostImage.create({ contentType: type, data, size: data.length })
  res.status(201).json({ id: String(img._id), url: `/api/news/images/${img._id}` })
})

export default router
