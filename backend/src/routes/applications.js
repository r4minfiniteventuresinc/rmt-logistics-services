// Public: job seekers apply from the Careers page.
import { Router } from 'express'
import mongoose from 'mongoose'
import { Application, Job } from '../models/index.js'
import { badRequest, text } from '../lib/validate.js'
import { rateLimit } from '../middleware/rateLimit.js'

const router = Router()

router.post(
  '/',
  rateLimit({ max: 10, windowMs: 3600_000, message: 'Too many applications from this connection. Please try again later.' }),
  async (req, res) => {
    const data = {
      name: text(req.body, 'name', { max: 120 }),
      contact: text(req.body, 'contact', { max: 120 }),
      location: text(req.body, 'location', { required: false, max: 120 }),
      message: text(req.body, 'message', { required: false, max: 2000 }),
      job: null,
    }

    const jobId = req.body?.jobId
    if (jobId !== undefined && jobId !== null && jobId !== '') {
      const job = mongoose.isValidObjectId(jobId) && (await Job.findOne({ _id: jobId, isOpen: true }, 'title'))
      if (!job) throw badRequest('That job is no longer open')
      data.job = job._id
      data.jobTitle = job.title
    }

    const doc = await Application.create(data)
    res.status(201).json({ ok: true, id: doc.id })
  }
)

export default router
