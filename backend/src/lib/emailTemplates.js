// HTML emails styled like the website (same colors, Poppins, dark header with the white logo).
// Email apps ignore most CSS, so everything is tables and inline styles.
import { config } from '../config.js'

const C = {
  bg: '#f7f7f5',
  surface: '#ffffff',
  fg: '#232626',
  muted: '#565c5c',
  line: '#dcdedb',
  orange: '#d98008',
  accentText: '#9a4a00',
}
const FONT = "'Poppins', 'Segoe UI', Helvetica, Arial, sans-serif"

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

export const looksLikeEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)
const looksLikePhone = (s) => /^\+?[\d\s()-]{7,}$/.test(s)

const BADGE = {
  employer: { bg: '#e5eefb', fg: '#1f4f8f' },
  'job-seeker': { bg: '#fdf0dc', fg: '#8a4b00' },
}

function formatManila(date) {
  return new Intl.DateTimeFormat('en-PH', {
    timeZone: config.timezone,
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date)
}

function button(href, label, primary) {
  const style = primary
    ? `background:${C.fg};color:#ffffff;border:1px solid ${C.fg};`
    : `background:${C.surface};color:${C.fg};border:1px solid ${C.fg};`
  return `<a href="${escape(href)}" style="${style}display:inline-block;padding:12px 22px;border-radius:4px;font:600 14px ${FONT};text-decoration:none;margin:0 8px 8px 0;">${escape(label)}</a>`
}

function row(label, valueHtml) {
  return `<tr>
  <td style="padding:12px 0;border-bottom:1px solid ${C.line};width:150px;vertical-align:top;font:600 11px ${FONT};letter-spacing:1.2px;text-transform:uppercase;color:${C.fg};">${label}</td>
  <td style="padding:12px 0;border-bottom:1px solid ${C.line};vertical-align:top;font:500 15px ${FONT};color:${C.fg};word-break:break-word;">${valueHtml}</td>
</tr>`
}

// New Contact form message, sent to the team.
export function contactMessageEmail({ senderType, senderLabel, name, contact, message, createdAt = new Date() }) {
  const site = config.siteUrl
  const when = formatManila(createdAt)
  const badge = BADGE[senderType] || { bg: C.line, fg: C.muted }

  let contactHtml = escape(contact)
  let replyButton = ''
  if (looksLikeEmail(contact)) {
    contactHtml = `<a href="mailto:${escape(contact)}" style="color:${C.accentText};">${escape(contact)}</a>`
    replyButton = button(`mailto:${contact}`, `Reply to ${name.split(/\s+/)[0]}`, true)
  } else if (looksLikePhone(contact)) {
    const tel = contact.replace(/[^\d+]/g, '')
    contactHtml = `<a href="tel:${escape(tel)}" style="color:${C.accentText};">${escape(contact)}</a>`
    replyButton = button(`tel:${tel}`, `Call ${name.split(/\s+/)[0]}`, true)
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>New website message</title>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>
<body style="margin:0;padding:0;background:${C.bg};">
<div style="display:none;max-height:0;overflow:hidden;">${escape(senderLabel)} · ${escape(message.slice(0, 120))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">

    <tr><td style="background:${C.fg};padding:24px 32px;border-radius:6px 6px 0 0;">
      <a href="${escape(site)}"><img src="${escape(site)}/rmt-logo-white.png" width="120" alt="RMT Logistics Services" style="display:block;border:0;width:120px;height:auto;"></a>
    </td></tr>
    <tr><td style="height:4px;line-height:4px;font-size:0;background:${C.orange};">&nbsp;</td></tr>

    <tr><td style="background:${C.surface};padding:32px;border-radius:0 0 6px 6px;">
      <p style="margin:0 0 8px;font:600 12px ${FONT};letter-spacing:1.6px;text-transform:uppercase;color:${C.accentText};">New website message</p>
      <h1 style="margin:0 0 14px;font:700 26px/1.25 ${FONT};color:${C.fg};">${escape(name)} sent you a message</h1>
      <span style="display:inline-block;background:${badge.bg};color:${badge.fg};font:600 12px ${FONT};padding:4px 12px;border-radius:999px;">${escape(senderLabel)}</span>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;border-top:2px solid ${C.fg};">
        ${row('Name', escape(name))}
        ${row('Email or mobile', contactHtml)}
        ${row('Received', escape(when))}
      </table>

      <p style="margin:28px 0 8px;font:600 11px ${FONT};letter-spacing:1.2px;text-transform:uppercase;color:${C.fg};">Message</p>
      <div style="background:${C.bg};border-left:6px solid ${C.orange};padding:16px 18px;font:400 15px/1.6 ${FONT};color:${C.fg};white-space:pre-wrap;word-break:break-word;">${escape(message)}</div>

      <div style="margin-top:28px;">
        ${replyButton}${button(`${site}/admin`, 'Open admin inbox', !replyButton)}
      </div>
    </td></tr>

    <tr><td style="padding:20px 32px;font:400 12px/1.6 ${FONT};color:${C.muted};text-align:center;">
      Sent from the Contact page of <a href="${escape(site)}" style="color:${C.muted};">${escape(site.replace(/^https?:\/\//, ''))}</a>.<br>
      This message is also saved in the admin inbox.
    </td></tr>

  </table>
</td></tr>
</table>
</body>
</html>`

  const text = `New website message

Contacting as: ${senderLabel}
Name: ${name}
Email or mobile: ${contact}
Received: ${when}

${message}

Admin inbox: ${site}/admin
Sent from the Contact page of ${site}.`

  return { subject: `New website message from ${name} (${senderLabel})`, html, text }
}
