// Simple in-memory rate limiting per IP. Good enough for one server;
// counts reset when the server restarts.

// Limits every request: e.g. at most 10 form submissions per IP per hour.
export function rateLimit({ max, windowMs, message }) {
  const hits = new Map() // ip -> { count, resetAt }
  return (req, res, next) => {
    const now = Date.now()
    let h = hits.get(req.ip)
    if (!h || now > h.resetAt) {
      h = { count: 0, resetAt: now + windowMs }
      hits.set(req.ip, h)
    }
    h.count++
    if (h.count > max) {
      const minutes = Math.ceil((h.resetAt - now) / 60_000)
      return res.status(429).json({ error: message || `Too many requests. Try again in ${minutes} minute(s).` })
    }
    // Drop expired entries now and then so the map doesn't grow forever.
    if (hits.size > 10_000) for (const [ip, v] of hits) if (now > v.resetAt) hits.delete(ip)
    next()
  }
}

// Counts only failures (the route reports them), e.g. wrong passwords.
export function failureLimiter({ max, windowMs }) {
  const fails = new Map()
  return {
    blockedMinutes(ip) {
      const f = fails.get(ip)
      if (!f) return 0
      if (Date.now() > f.resetAt) {
        fails.delete(ip)
        return 0
      }
      return f.count >= max ? Math.ceil((f.resetAt - Date.now()) / 60_000) : 0
    },
    fail(ip) {
      const f = fails.get(ip)
      if (!f || Date.now() > f.resetAt) fails.set(ip, { count: 1, resetAt: Date.now() + windowMs })
      else f.count++
    },
    reset(ip) {
      fails.delete(ip)
    },
  }
}
