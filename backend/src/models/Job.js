import mongoose from 'mongoose'
import { toJsonOptions } from './plugins.js'

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    desc: { type: String, required: true, trim: true, maxlength: 2000 },
    categories: { type: [{ type: String, trim: true }], default: [] },
    location: { type: String, required: true, trim: true, maxlength: 120 },
    isOpen: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, toJSON: toJsonOptions() }
)

export const Job = mongoose.model('Job', jobSchema)
