import jwt from 'jsonwebtoken'
import { config } from '../config.js'

export function signSession(admin) {
  const token = jwt.sign({ sub: String(admin._id), username: admin.username }, config.jwtSecret, {
    expiresIn: `${config.sessionHours}h`,
  })
  const expiresAt = new Date(Date.now() + config.sessionHours * 3600_000).toISOString()
  return { token, expiresAt, username: admin.username }
}

// Lets the request through only with a valid login token: `Authorization: Bearer <token>`.
export function requireAdmin(req, res, next) {
  const header = req.get('authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  try {
    req.admin = jwt.verify(token, config.jwtSecret)
    next()
  } catch {
    res.status(401).json({ error: 'Please log in again.' })
  }
}
