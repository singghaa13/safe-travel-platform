import express from 'express'
import { body } from 'express-validator'
import { createTrip, getTrips, getTripById, updateTrip, deleteTrip, getDestinations } from '../controllers/tripController.js'
import { validateRequest } from '../utils/validation.js'
import { requirePermission } from '../security/permissions.js'

const router = express.Router()

router.get('/destinations', getDestinations)
router.use(requirePermission('trip:own'))

router.get('/', getTrips)
router.post('/', [
  body('destination').isString().trim().isLength({ min: 2, max: 80 }).withMessage('Enter where you are going'),
  body('travelers').isInt({ min: 1, max: 20 }).withMessage('Travellers must be between 1 and 20'),
  body('budget').optional({ values: 'falsy' }).isInt({ min: 0 }).withMessage('Enter the budget in rupees').toInt(),
  body('interests').optional().isArray({ max: 10 }),
  body('interests.*').isString().isLength({ max: 30 }),
  body('notes').optional().isString().isLength({ max: 1000 }).withMessage('Keep notes under 1000 characters')
], validateRequest, createTrip)
router.get('/:id', getTripById)
router.put('/:id', [
  body('days').optional().isArray(),
  body('notes').optional().isString().isLength({ max: 1000 }).withMessage('Keep notes under 1000 characters')
], validateRequest, updateTrip)
router.delete('/:id', deleteTrip)

export default router
