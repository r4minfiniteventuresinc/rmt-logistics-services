import { Router } from 'express'
import { Message } from '../../models/index.js'
import { notFound, objectId } from '../../lib/validate.js'

const router = Router()

router.get('/', async (_req, res) => {
  res.json(await Message.find().sort({ createdAt: -1 }).limit(1000))
})

router.delete('/:id', async (req, res) => {
  const doc = await Message.findByIdAndDelete(objectId(req.params.id))
  if (!doc) throw notFound('Message not found')
  res.status(204).end()
})

export default router
