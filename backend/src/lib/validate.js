// Small input checkers. Each returns the clean value or throws a 400 with a readable message.
import mongoose from 'mongoose'

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export const badRequest = (message) => new HttpError(400, message)
export const notFound = (message = 'Not found') => new HttpError(404, message)

export function text(body, field, { required = true, max = 2000 } = {}) {
  const v = body?.[field]
  if (v === undefined || v === null || String(v).trim() === '') {
    if (required) throw badRequest(`${field} is required`)
    return undefined
  }
  if (typeof v !== 'string') throw badRequest(`${field} must be text`)
  const s = v.trim()
  if (s.length > max) throw badRequest(`${field} is too long (max ${max} characters)`)
  return s
}

export function textList(body, field) {
  const v = body?.[field] ?? []
  if (!Array.isArray(v) || v.some((c) => typeof c !== 'string' || !c.trim())) {
    throw badRequest(`${field} must be a list of text values`)
  }
  return v.map((c) => c.trim())
}

export function oneOf(value, allowed, field) {
  if (!allowed.includes(value)) throw badRequest(`${field} must be one of: ${allowed.join(', ')}`)
  return value
}

export function objectId(value, field = 'id') {
  if (!mongoose.isValidObjectId(value)) throw badRequest(`Invalid ${field}`)
  return value
}
