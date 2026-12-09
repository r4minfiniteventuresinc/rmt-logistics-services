// JSON output shared by every model: `id` instead of `_id`, no `__v`,
// and any field listed in `hidden` (e.g. passwordHash) is never sent.
export function toJsonOptions(hidden = []) {
  return {
    versionKey: false,
    transform(_doc, ret) {
      ret.id = String(ret._id)
      delete ret._id
      for (const f of hidden) delete ret[f]
      return ret
    },
  }
}
