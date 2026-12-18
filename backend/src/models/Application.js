import mongoose from 'mongoose'
import { toJsonOptions } from './plugins.js'

// Order matters: it is the hiring pipeline, and the dashboard shows it in this order.
export const APPLICATION_STATUSES = ['new', 'contacted', 'hired', 'rejected']

const applicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', default: null, index: true },
    // Copied at apply time so stats and the list still make sense if the job is renamed or deleted.
    jobTitle: { type: String, trim: true, maxlength: 120 },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    contact: { type: String, required: true, trim: true, maxlength: 120 },
    location: { type: String, trim: true, maxlength: 120 },
    // Older applications have a message instead of a resume.
    message: { type: String, trim: true, maxlength: 2000 },
    resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', default: null },
    resumeName: { type: String, trim: true, maxlength: 200 },
    resumeSize: { type: Number },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'new', index: true },
  },
  { timestamps: true, toJSON: toJsonOptions() }
)

applicationSchema.index({ createdAt: -1 })

export const Application = mongoose.model('Application', applicationSchema)
