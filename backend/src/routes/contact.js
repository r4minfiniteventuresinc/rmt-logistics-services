// Public: the Contact page form.
import { Router } from 'express'
import { Message, SENDER_TYPES } from '../models/index.js'
import { oneOf, text } from '../lib/validate.js'
import { rateLimit } from '../middleware/rateLimit.js'
import { notifyContactMessage } from '../lib/mail.js'

const router = Router()

router.post(
  '/',
  rateLimit({ max: 10, windowMs: 3600_000, message: 'Too many messages from this connection. Please try again later.' }),
  async (req, res) => {
    const doc = await Message.create({
      senderType: oneOf(req.body?.senderType, SENDER_TYPES, 'senderType'),
      name: text(req.body, 'name', { max: 120 }),
      contact: text(req.body, 'contact', { max: 120 }),
      message: text(req.body, 'message', { max: 5000 }),
    })
    res.status(201).json({ ok: true, id: doc.id })
    notifyContactMessage(doc) // after replying, so a slow email never delays the visitor
  }
)

export default router
