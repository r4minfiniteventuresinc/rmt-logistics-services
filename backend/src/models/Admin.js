import mongoose from 'mongoose'
import { toJsonOptions } from './plugins.js'

const adminSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 60 },
    passwordHash: { type: String, required: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true, toJSON: toJsonOptions(['passwordHash']) }
)

export const Admin = mongoose.model('Admin', adminSchema)
