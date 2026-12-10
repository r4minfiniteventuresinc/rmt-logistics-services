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
  // Public website address, used for links and the logo in emails.
  siteUrl: (process.env.SITE_URL || 'https://rmtlogisticsservices.com').replace(/\/+$/, ''),
  // Email alerts for Contact form messages (Resend). Without a key, messages are only saved.
  resendApiKey: process.env.RESEND_API_KEY || '',
  // Until a domain is verified in Resend, only onboarding@resend.dev works as the sender,
  // and it can only deliver to the Resend account's own email.
  mailFrom: process.env.MAIL_FROM || 'RMT Website <onboarding@resend.dev>',
  // Comma-separated list of inboxes that get the alerts. Empty means no emails are sent.
  mailTo: (process.env.MAIL_TO || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
}
