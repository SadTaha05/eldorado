// The last stop of every request. All errors leave the server in one format.
import { UniqueConstraintError, ForeignKeyConstraintError, OptimisticLockError } from 'sequelize'
import { ApiError } from '../utils/ApiError.js'
import { env } from '../config/env.js'

export function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`There is no endpoint ${req.method} ${req.path}.`, 40400))
}

function toApiError(error) {
  if (error instanceof ApiError) return error
  if (error instanceof UniqueConstraintError) return ApiError.conflict('This value already exists.', 40900)
  if (error instanceof ForeignKeyConstraintError) {
    return ApiError.conflict('This object is still in use, or a linked object does not exist.', 40902)
  }
  if (error instanceof OptimisticLockError) {
    return ApiError.conflict('Someone else changed this a moment ago. Reload the page and try again.', 40903)
  }
  // Two transactions waited for each other. MySQL stopped one of them.
  if (error.original?.code === 'ER_LOCK_DEADLOCK') {
    return ApiError.conflict('Two changes happened at the same moment. Please try again.', 40904)
  }
  if (error.type === 'entity.parse.failed') return ApiError.badRequest('The request is not valid JSON.', null, 40002)
  if (error.type === 'entity.too.large') return new ApiError(413, 41301, 'The request is too large.')
  return null
}

// Express recognises an error handler by its four parameters, so "next" must stay.
export function errorHandler(error, req, res, next) {
  const known = toApiError(error)

  if (!known) {
    // The details go to the server log only. The browser never sees them.
    if (!env.isTest) console.error(error)
    return res.status(500).json({ code: 50001, message: 'Something went wrong on our side. Please try again.', data: null })
  }

  return res.status(known.status).json({ code: known.code, message: known.message, data: known.data })
}
