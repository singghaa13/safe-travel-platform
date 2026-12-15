import { validationResult } from 'express-validator'

// Middleware to validate request data
export const validateRequest = (req, res, next) => {
  const errors = validationResult(req)
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => ({
      field: error.path,
      message: error.msg
    }))
    
    return res.status(400).json({
      success: false,
      message: errorMessages[0].message,
      errors: errorMessages
    })
  }
  
  next()
}
