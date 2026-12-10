import mongoose from 'mongoose'
import { toJsonOptions } from './plugins.js'

export const SENDER_TYPES = ['employer', 'job-seeker']
export const SENDER_LABELS = { employer: 'Employer', 'job-seeker': 'Job seeker' }

const messageSchema = new mongoose.Schema(
  {
    // Required by the Contact form; not required here because older messages don't have it.
    senderType: { type: String, enum: SENDER_TYPES },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    contact: { type: String, required: true, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
  },
  { timestamps: true, toJSON: toJsonOptions() }
)

messageSchema.index({ createdAt: -1 })

export const Message = mongoose.model('Message', messageSchema)
