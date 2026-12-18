import { Router } from 'express'
import { Application, APPLICATION_STATUSES, Resume } from '../../models/index.js'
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

// The resume file. ?download=1 saves it instead of opening it in the browser.
router.get('/:id/resume', async (req, res) => {
  const app = await Application.findById(objectId(req.params.id), 'resume')
  const file = app?.resume && (await Resume.findById(app.resume))
  if (!file) throw notFound('Resume not found')
  const disposition = req.query.download ? 'attachment' : 'inline'
  res.set({
    'Content-Type': file.contentType,
    'Content-Length': file.size,
    'Content-Disposition': `${disposition}; filename="${file.filename.replace(/[^\x20-\x7e]/g, '_')}"; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
  })
  res.send(file.data)
})

router.delete('/:id', async (req, res) => {
  const doc = await Application.findByIdAndDelete(objectId(req.params.id))
  if (!doc) throw notFound('Application not found')
  if (doc.resume) await Resume.deleteOne({ _id: doc.resume })
  res.status(204).end()
})

export default router
