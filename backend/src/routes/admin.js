import express from 'express'
import { body } from 'express-validator'
import { listAudit, listSos, listUsers, moderateListing, pendingListings, removeReview, updateUser } from '../controllers/adminController.js'
import { requirePermission } from '../security/permissions.js'
import { validateRequest } from '../utils/validation.js'

const router = express.Router()

router.get('/listings', requirePermission('listing:moderate'), pendingListings)
router.patch('/listings/:id', requirePermission('listing:moderate'), body('status').isString().isIn(['verified', 'rejected']).withMessage('Unknown status'), validateRequest, moderateListing)
router.delete('/reviews/:id', requirePermission('review:moderate'), removeReview)
router.get('/users', requirePermission('user:read'), listUsers)
router.patch('/users/:id', requirePermission('user:manage'), [
  body('password').isString().notEmpty().withMessage('Enter your password to confirm'),
  body('role').optional().isString(),
  body('isActive').optional().isBoolean({ strict: true })
], validateRequest, updateUser)
router.get('/sos', requirePermission('sos:read'), listSos)
router.get('/audit', requirePermission('audit:read'), listAudit)

export default router
