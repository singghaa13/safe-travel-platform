import express from 'express'
import { body } from 'express-validator'
import { searchListings, getListing, myListings, createListing, updateListing, deleteListing, addReview } from '../controllers/listingController.js'
import { validateRequest } from '../utils/validation.js'
import { requirePermission } from '../security/permissions.js'
import { perUser, rateLimit } from '../security/rateLimit.js'
import { KINDS } from '../models/Listing.js'

const router = express.Router()
const own = requirePermission('listing:own')

const rules = [
  body('title').isString().trim().isLength({ min: 5, max: 100 }).withMessage('Use a title of 5 to 100 characters'),
  body('description').isString().trim().isLength({ min: 30, max: 2000 }).withMessage('Describe it in at least 30 characters'),
  body('city').isString().trim().isLength({ min: 1, max: 80 }).withMessage('Enter the city'),
  body('state').isString().trim().isLength({ min: 1, max: 80 }).withMessage('Enter the state'),
  body('price').isInt({ min: 1, max: 1000000 }).withMessage('Enter a price in rupees').toInt(),
  body('capacity').isInt({ min: 1, max: 50 }).withMessage('Enter how many people it is for (1 to 50)').toInt(),
  body(['languages', 'amenities', 'safety']).optional().isArray({ max: 30 }).withMessage('List 30 things at most'),
  body(['languages.*', 'amenities.*', 'safety.*']).isString().trim().isLength({ min: 1, max: 100 }).withMessage('Keep each item under 100 characters'),
  body(['womenFriendly', 'stepFree']).optional().isBoolean({ strict: true })
]

router.get('/', searchListings)
router.get('/mine', own, myListings)
router.get('/:id', getListing)
router.post('/', own, rateLimit({ max: 20, minutes: 60, by: perUser }), body('kind').isIn(KINDS).withMessage('Choose what you are listing'), rules, validateRequest, createListing)
router.put('/:id', own, rules, validateRequest, updateListing)
router.delete('/:id', own, deleteListing)
router.post('/:id/reviews', requirePermission('review:create'), [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Choose 1 to 5 stars'),
  body('comment').isString().trim().isLength({ min: 10, max: 1000 }).withMessage('Write at least 10 characters')
], validateRequest, addReview)

export default router
