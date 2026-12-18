// The Express app: middleware and route wiring. Starting the server is in server.js.
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import { config } from './config.js'
import { errorHandler, notFoundHandler } from './middleware/errors.js'
import jobs from './routes/jobs.js'
import applications from './routes/applications.js'
import contact from './routes/contact.js'
import news from './routes/news.js'
import auth from './routes/auth.js'
import admin from './routes/admin/index.js'

export const app = express()

// Behind a host's proxy (Render, Railway...), so req.ip is the visitor's real IP.
app.set('trust proxy', 1)
app.disable('x-powered-by')
app.use(cors({ origin: config.corsOrigins }))
// Applications carry a resume file (base64 in JSON), so they get a bigger limit.
app.use('/api/applications', express.json({ limit: '8mb' }))
app.use(express.json({ limit: '50kb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' })
})

// Public
app.use('/api/jobs', jobs)
app.use('/api/applications', applications)
app.use('/api/contact', contact)
app.use('/api/news', news)
app.use('/api/auth', auth)

// Login required
app.use('/api/admin', admin)

app.use('/api', notFoundHandler)
app.use(errorHandler)
