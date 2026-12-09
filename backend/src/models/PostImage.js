// Cover images for news posts, stored in MongoDB so no separate file host is needed.
// The admin page shrinks photos before uploading (max 1600px wide), so each is a few hundred KB.
import mongoose from 'mongoose'

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024

const postImageSchema = new mongoose.Schema(
  {
    contentType: { type: String, required: true, enum: IMAGE_TYPES },
    data: { type: Buffer, required: true },
    size: { type: Number, required: true },
  },
  { timestamps: true }
)

export const PostImage = mongoose.model('PostImage', postImageSchema)
