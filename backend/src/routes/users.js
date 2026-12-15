import express from 'express'
import { body } from 'express-validator'
import { getProfile, updateProfile, updateEmergencyContacts, getWishlist, setWishlist, uploadPhoto, deleteAccount } from '../controllers/userController.js'
import { validateRequest } from '../utils/validation.js'
import { requirePermission } from '../security/permissions.js'
import { receivePhoto } from '../middleware/upload.js'
import { perUser, rateLimit } from '../security/rateLimit.js'

const router = express.Router()
router.use(requirePermission('profile:own'))

router.get('/profile', getProfile)
router.put('/profile', [
  body('firstName').optional().isString().trim().isLength({ min: 1, max: 50 }).withMessage('Enter your first name'),
  body('lastName').optional().isString().trim().isLength({ min: 1, max: 50 }).withMessage('Enter your last name'),
  body('bio').optional().isString().isLength({ max: 500 }).withMessage('Keep the bio under 500 characters')
], validateRequest, updateProfile)
router.put('/emergency-contacts', body('contacts').isArray({ max: 2 }).withMessage('Add up to two contacts'), validateRequest, updateEmergencyContacts)
router.get('/wishlist', getWishlist)
router.put('/wishlist/:listingId', body('saved').isBoolean(), validateRequest, setWishlist)
router.post('/photos', requirePermission('listing:own'), rateLimit({ max: 40, minutes: 60, by: perUser }), receivePhoto, uploadPhoto)
router.delete('/account', rateLimit({ max: 5, minutes: 15, by: perUser }), deleteAccount)

export default router
