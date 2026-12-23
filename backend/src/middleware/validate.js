// Checks a part of the request (body, query or params) against a Zod schema.
// The checked and converted values are stored in req.valid.
import { ApiError } from '../utils/ApiError.js'

export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {})

    if (!result.success) {
      const fields = {}
      for (const issue of result.error.issues) {
        const field = issue.path.join('.') || 'form'
        fields[field] ??= issue.message
      }
      throw ApiError.badRequest('Please check the marked fields.', { fields })
    }

    req.valid = { ...req.valid, [source]: result.data }
    next()
  }
}
