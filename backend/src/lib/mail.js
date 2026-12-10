// Sends email through Resend's HTTP API (no SDK needed).
import { config } from '../config.js'

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const looksLikeEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)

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
export async function notifyContactMessage({ name, contact, message }) {
  if (!config.resendApiKey || !config.mailTo.length) return
  try {
    await send({
      from: config.mailFrom,
      to: config.mailTo,
      ...(looksLikeEmail(contact) && { reply_to: contact }),
      subject: `New website message from ${name}`,
      text: `Name: ${name}\nEmail or mobile: ${contact}\n\n${message}\n\nSent from the Contact page of the RMT website.`,
      html: `<p><b>Name:</b> ${escape(name)}<br><b>Email or mobile:</b> ${escape(contact)}</p>
<p style="white-space:pre-wrap">${escape(message)}</p>
<p style="color:#888;font-size:12px">Sent from the Contact page of the RMT website.</p>`,
    })
  } catch (err) {
    console.error('Could not send contact email:', err.message)
  }
}
