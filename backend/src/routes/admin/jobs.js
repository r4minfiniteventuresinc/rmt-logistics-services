import { Router } from 'express'
import { Job } from '../../models/index.js'
import { notFound, objectId, text, textList } from '../../lib/validate.js'

const router = Router()

// All jobs, including closed ones.
router.get('/', async (_req, res) => {
  res.json(await Job.find().sort({ createdAt: -1 }))
})

router.post('/', async (req, res) => {
  const job = await Job.create({
    title: text(req.body, 'title', { max: 120 }),
    desc: text(req.body, 'desc', { max: 2000 }),
    location: text(req.body, 'location', { max: 120 }),
    categories: textList(req.body, 'categories'),
    isOpen: req.body?.isOpen !== false,
  })
  res.status(201).json(job)
})

// Partial update: send only the fields to change. `{ "isOpen": false }` hides a job from the site.
router.patch('/:id', async (req, res) => {
  const b = req.body || {}
  const update = {}
  if ('title' in b) update.title = text(b, 'title', { max: 120 })
  if ('desc' in b) update.desc = text(b, 'desc', { max: 2000 })
  if ('location' in b) update.location = text(b, 'location', { max: 120 })
  if ('categories' in b) update.categories = textList(b, 'categories')
  if ('isOpen' in b) update.isOpen = !!b.isOpen

  const job = await Job.findByIdAndUpdate(objectId(req.params.id), update, { new: true, runValidators: true })
  if (!job) throw notFound('Job not found')
  res.json(job)
})

router.delete('/:id', async (req, res) => {
  const job = await Job.findByIdAndDelete(objectId(req.params.id))
  if (!job) throw notFound('Job not found')
  res.status(204).end()
})

export default router
