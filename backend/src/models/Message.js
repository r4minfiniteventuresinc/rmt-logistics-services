import mongoose from 'mongoose'
import { toJsonOptions } from './plugins.js'

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    contact: { type: String, required: true, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
  },
  { timestamps: true, toJSON: toJsonOptions() }
)

messageSchema.index({ createdAt: -1 })

export const Message = mongoose.model('Message', messageSchema)
