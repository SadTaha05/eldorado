// An error with an HTTP status and a business code, for example 404 and 40401.
// Services throw it; the error handler turns it into JSON.
export class ApiError extends Error {
  constructor(status, code, message, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.data = data
  }

  static badRequest(message, data = null, code = 40001) {
    return new ApiError(400, code, message, data)
  }

  static unauthorized(message = 'Please log in to continue.', code = 40101) {
    return new ApiError(401, code, message)
  }

  static forbidden(message = 'You are not allowed to do this.', code = 40301) {
    return new ApiError(403, code, message)
  }

  static notFound(message = 'This page or object does not exist.', code = 40401) {
    return new ApiError(404, code, message)
  }

  static conflict(message, code = 40901, data = null) {
    return new ApiError(409, code, message, data)
  }

  static tooMany(message, code = 42901) {
    return new ApiError(429, code, message)
  }
}
