// Public: open jobs for the Careers page.
import { Router } from 'express'
import { Job } from '../models/index.js'
import { notFound, objectId } from '../lib/validate.js'

const router = Router()

router.get('/', async (_req, res) => {
  res.json(await Job.find({ isOpen: true }).sort({ createdAt: -1 }))
})

router.get('/:id', async (req, res) => {
  const job = await Job.findOne({ _id: objectId(req.params.id), isOpen: true })
  if (!job) throw notFound('Job not found')
  res.json(job)
})

export default router
