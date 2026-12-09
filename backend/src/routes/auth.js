// Admin login.
import { Router } from 'express'
import { Admin } from '../models/index.js'
import { DUMMY_HASH, verifyPassword } from '../lib/password.js'
import { badRequest } from '../lib/validate.js'
import { requireAdmin, signSession } from '../middleware/auth.js'
import { failureLimiter } from '../middleware/rateLimit.js'

const router = Router()
// 5 wrong passwords per IP locks login for 15 minutes.
const loginFails = failureLimiter({ max: 5, windowMs: 15 * 60_000 })

router.post('/login', async (req, res) => {
  const waitMin = loginFails.blockedMinutes(req.ip)
  if (waitMin) {
    return res.status(429).json({ error: `Too many failed attempts. Try again in ${waitMin} minute(s).` })
  }
  const username = typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : ''
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (!username || !password) throw badRequest('Username and password are required')

  const admin = await Admin.findOne({ username })
  const ok = await verifyPassword(password, admin ? admin.passwordHash : DUMMY_HASH)
  if (!admin || !ok) {
    loginFails.fail(req.ip)
    return res.status(401).json({ error: 'Wrong username or password' })
  }
  loginFails.reset(req.ip)
  admin.lastLoginAt = new Date()
  await admin.save()
  res.json(signSession(admin))
})

// Lets the admin page check that a saved session is still valid.
router.get('/me', requireAdmin, (req, res) => {
  res.json({ username: req.admin.username })
})

export default router
