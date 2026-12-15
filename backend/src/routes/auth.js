import express from 'express'
import { body } from 'express-validator'
import { register, login, logout, refreshToken, forgotPassword, resetPassword } from '../controllers/authController.js'
import { validateRequest } from '../utils/validation.js'
import { requireAppHeader } from '../security/guard.js'
import { rateLimit } from '../security/rateLimit.js'

const router = express.Router()

const email = body('email').isString().bail().isLength({ max: 254 }).isEmail().withMessage('Enter a valid email').normalizeEmail()
const newPassword = body('password').isString().isLength({ min: 8, max: 72 }).withMessage('Use a password of 8 to 72 characters')

router.post('/register', rateLimit({ max: 20, minutes: 60 }), [
  body('firstName').isString().trim().isLength({ min: 1, max: 50 }).withMessage('Enter your first name'),
  body('lastName').isString().trim().isLength({ min: 1, max: 50 }).withMessage('Enter your last name'),
  email, newPassword
], validateRequest, register)
router.post('/login', rateLimit({ max: 50, minutes: 15 }), [email, body('password').isString().isLength({ min: 1, max: 200 }).withMessage('Enter your password')], validateRequest, login)
router.post('/refresh-token', requireAppHeader, refreshToken)
router.post('/logout', requireAppHeader, logout)
router.post('/forgot-password', rateLimit({ max: 5, minutes: 60 }), [email], validateRequest, forgotPassword)
router.post('/reset-password', rateLimit({ max: 10, minutes: 60 }), [body('token').isString().isLength({ min: 20, max: 200 }).withMessage('This reset link is not complete'), newPassword], validateRequest, resetPassword)

export default router
