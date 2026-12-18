// Public: job seekers apply from the Careers page, with a resume file.
import { Router } from 'express'
import mongoose from 'mongoose'
import { Application, Job, Resume, RESUME_TYPES, MAX_RESUME_BYTES } from '../models/index.js'
import { badRequest, text } from '../lib/validate.js'
import { rateLimit } from '../middleware/rateLimit.js'

const router = Router()

// body.resume = { name: 'juan-resume.pdf', data: '<base64>' }
// The type is decided from the file's own bytes, not from what the browser claims.
function readResume(body) {
  const r = body?.resume
  if (!r || typeof r !== 'object' || typeof r.data !== 'string' || !r.data) {
    throw badRequest('Please attach your resume.')
  }
  const filename = text(r, 'name', { max: 200 }).replace(/[\\/\r\n"]/g, '_')
  const data = Buffer.from(r.data, 'base64')
  if (data.length === 0) throw badRequest('Your resume file is empty.')
  if (data.length > MAX_RESUME_BYTES) throw badRequest('Your resume is too big (max 5 MB).')

  const ext = filename.split('.').pop().toLowerCase()
  const type = Object.keys(RESUME_TYPES).find((t) => RESUME_TYPES[t].ext.includes(ext))
  if (!type || !RESUME_TYPES[type].magic(data)) {
    throw badRequest('Your resume must be a PDF, Word (DOC/DOCX), JPG or PNG file.')
  }
  return { filename, contentType: type, size: data.length, data }
}

router.post(
  '/',
  rateLimit({ max: 10, windowMs: 3600_000, message: 'Too many applications from this connection. Please try again later.' }),
  async (req, res) => {
    const data = {
      name: text(req.body, 'name', { max: 120 }),
      contact: text(req.body, 'contact', { max: 120 }),
      location: text(req.body, 'location', { required: false, max: 120 }),
      job: null,
    }
    const file = readResume(req.body)

    const jobId = req.body?.jobId
    if (jobId !== undefined && jobId !== null && jobId !== '') {
      const job = mongoose.isValidObjectId(jobId) && (await Job.findOne({ _id: jobId, isOpen: true }, 'title'))
      if (!job) throw badRequest('That job is no longer open')
      data.job = job._id
      data.jobTitle = job.title
    }

    const resume = await Resume.create(file)
    try {
      const doc = await Application.create({ ...data, resume: resume._id, resumeName: file.filename, resumeSize: file.size })
      res.status(201).json({ ok: true, id: doc.id })
    } catch (err) {
      await Resume.deleteOne({ _id: resume._id })
      throw err
    }
  }
)

export default router
