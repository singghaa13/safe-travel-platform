// Turns any error into a short answer that is safe to show
const describe = (err) => {
  if (err.name === 'CastError') return [404, 'Not found']
  if (err.code === 11000) return [409, 'That already exists']
  if (err.name === 'ValidationError') return [400, Object.values(err.errors).map(e => (e.name === 'CastError' ? `Check the ${e.path}` : e.message)).join('. ')]
  if (err.type === 'entity.too.large') return [413, 'That is too large. Photos can be 5 MB at most.']
  if (err.type === 'entity.parse.failed') return [400, 'The request could not be read']
  if (err.isOperational) return [err.statusCode, err.message]
  const status = err.statusCode ?? err.status
  return status >= 400 && status < 500 ? [status, 'The request was refused'] : [500, null]
}

export const errorHandler = (err, req, res, next) => {
  const [status, message] = describe(err)
  // Unexpected errors can contain file paths or queries, so they stay in the log
  if (status >= 500) console.error('Error:', req.method, req.path, err)
  res.status(status).json({ success: false, message: message ?? 'Something went wrong on our side. Please try again.' })
}

// 404 Not Found handler
export const notFound = (req, res, next) => {
  res.status(404).json({ success: false, message: 'Not found' })
}

// Async error wrapper
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}

// Custom error class
export class AppError extends Error {
  constructor(message, statusCode) {
    super(message)
    this.statusCode = statusCode
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error'
    this.isOperational = true

    Error.captureStackTrace(this, this.constructor)
  }
}
