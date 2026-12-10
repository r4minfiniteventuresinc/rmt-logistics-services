// Sends email through Resend's HTTP API (no SDK needed).
import { config } from '../config.js'
import { SENDER_LABELS } from '../models/index.js'
import { contactMessageEmail, looksLikeEmail } from './emailTemplates.js'

async function send(payload) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.resendApiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`)
  return res.json()
}

// Alert the team about a new Contact form message. Never throws: the message is already saved.
export async function notifyContactMessage({ senderType, name, contact, message, createdAt }) {
  if (!config.resendApiKey || !config.mailTo.length) return
  const senderLabel = SENDER_LABELS[senderType] || 'Not given'
  try {
    await send({
      from: config.mailFrom,
      to: config.mailTo,
      ...(looksLikeEmail(contact) && { reply_to: contact }),
      ...contactMessageEmail({ senderType, senderLabel, name, contact, message, createdAt }),
    })
  } catch (err) {
    console.error('Could not send contact email:', err.message)
  }
}
