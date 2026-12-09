import { Router } from 'express'
import { Application, APPLICATION_STATUSES } from '../../models/index.js'
import { notFound, objectId, oneOf } from '../../lib/validate.js'

const router = Router()

// Newest first. Optional: ?status=new  ?job=<jobId>  ?limit=6 (max 1000)
router.get('/', async (req, res) => {
  const filter = {}
  if (req.query.status) filter.status = oneOf(req.query.status, APPLICATION_STATUSES, 'status')
  if (req.query.job) filter.job = objectId(req.query.job, 'job')
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 1000, 1), 1000)
  res.json(await Application.find(filter).sort({ createdAt: -1 }).limit(limit))
})

router.patch('/:id', async (req, res) => {
  const status = oneOf(req.body?.status, APPLICATION_STATUSES, 'status')
  const doc = await Application.findByIdAndUpdate(objectId(req.params.id), { status }, { new: true })
  if (!doc) throw notFound('Application not found')
  res.json(doc)
})

router.delete('/:id', async (req, res) => {
  const doc = await Application.findByIdAndDelete(objectId(req.params.id))
  if (!doc) throw notFound('Application not found')
  res.status(204).end()
})

export default router
