// Date helpers in Philippine time, so "today" and daily stats match the office clock.
import { config } from '../config.js'

const DAY_MS = 24 * 3600_000
const OFFSET_MS = config.utcOffsetHours * 3600_000

// Midnight (PH time) of the day `daysAgo` days before today, as a UTC Date.
export function startOfDay(daysAgo = 0, now = Date.now()) {
  const localMidnight = Math.floor((now + OFFSET_MS) / DAY_MS) * DAY_MS
  return new Date(localMidnight - OFFSET_MS - daysAgo * DAY_MS)
}

// "YYYY-MM-DD" in PH time.
export function dayKey(date) {
  return new Date(date.getTime() + OFFSET_MS).toISOString().slice(0, 10)
}

// The last `days` day keys, oldest first, ending today.
export function lastDays(days, now = Date.now()) {
  return Array.from({ length: days }, (_, i) => dayKey(startOfDay(days - 1 - i, now)))
}
