import express from 'express'
import { body } from 'express-validator'
import { createBooking, myBookings, hostingBookings, cancelBooking } from '../controllers/bookingController.js'
import { validateRequest } from '../utils/validation.js'
import { requirePermission } from '../security/permissions.js'
import { perUser, rateLimit } from '../security/rateLimit.js'

const router = express.Router()
router.use(requirePermission('booking:own'))

router.get('/', myBookings)
router.get('/hosting', hostingBookings)
router.post('/', rateLimit({ max: 30, minutes: 60, by: perUser }), [
  body('listingId').isString().notEmpty(),
  body('guests').isInt({ min: 1, max: 50 }).withMessage('Enter how many people are coming'),
  body('note').optional().isString().trim().isLength({ max: 500 }).withMessage('Keep the note under 500 characters')
], validateRequest, createBooking)
router.patch('/:id/cancel', cancelBooking)

export default router
