// All settings come from environment variables (backend/.env locally, host settings in production).
// Read once here so the rest of the code never touches process.env.

function required(name, check = (v) => !!v, hint = '') {
  const value = process.env[name]
  if (!check(value)) {
    console.error(`Missing or invalid ${name} in backend/.env. ${hint}`.trim())
    process.exit(1)
  }
  return value
}

export const config = {
  port: Number(process.env.PORT) || 4000,
  mongoUri: required('MONGODB_URI', undefined, 'Use your Atlas connection string.'),
  mongoDb: process.env.MONGODB_DB || 'rmt',
  jwtSecret: required('JWT_SECRET', (v) => v && v.length >= 32, 'It must be at least 32 characters.'),
  sessionHours: 12,
  // Comma-separated, e.g. "http://localhost:5173,https://rmtlogisticsph.com"
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  // Philippines has no daylight saving, so a fixed offset is exact.
  timezone: 'Asia/Manila',
  utcOffsetHours: 8,
}
