import bcrypt from 'bcryptjs'
import { db } from '../store/index.js'
import { asyncHandler, AppError } from '../utils/errorHandler.js'
import { audit } from '../security/audit.js'
import { endAllSessions } from '../security/sessions.js'
import { ROLES } from '../security/permissions.js'
import { createCounter } from '../security/rateLimit.js'

// GET /api/admin/listings: waiting to be checked
export const pendingListings = asyncHandler(async (req, res) => {
  res.json({ success: true, data: (await db.listings.find({ verificationStatus: 'pending' })).map(l => ({ ...l, own: l.ownerId === String(req.user.id) })) })
})

// PATCH /api/admin/listings/:id  { status }
export const moderateListing = asyncHandler(async (req, res) => {
  const listing = await db.listings.get(req.params.id)
  if (!listing) throw new AppError('Listing not found', 404)
  if (listing.ownerId === String(req.user.id)) throw new AppError('Somebody else has to check your own listing', 403)
  const data = await db.listings.update(listing.id, { verificationStatus: req.body.status })
  await audit(req, `listing.${req.body.status}`, listing.id, listing.title)
  res.json({ success: true, message: req.body.status === 'verified' ? 'Marked as checked' : 'Turned down', data })
})

// DELETE /api/admin/reviews/:id
export const removeReview = asyncHandler(async (req, res) => {
  const review = await db.reviews.get(req.params.id)
  if (!review) throw new AppError('Review not found', 404)
  await db.reviews.remove(review.id)
  await audit(req, 'review.removed', review.id, review.comment.slice(0, 200))
  res.json({ success: true, message: 'Review removed' })
})

// Only what is needed to manage an account: no phone numbers or contacts
const summary = ({ id, firstName, lastName, email, role, isActive, createdAt }) => ({ id, firstName, lastName, email, role, isActive: isActive !== false, createdAt })

// GET /api/admin/users
export const listUsers = asyncHandler(async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : ''
  const users = (await db.users.find()).filter(u => !q || `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(q))
  res.json({ success: true, count: users.length, data: users.slice(0, 100).map(summary) })
})

const confirmations = createCounter(5, 15 * 60_000)

// PATCH /api/admin/users/:id  { role?, isActive?, password }
// Asks for the admin's password again, so that an unlocked laptop is not enough.
export const updateUser = asyncHandler(async (req, res) => {
  const { role, isActive, password } = req.body
  const me = String(req.user.id)
  if (confirmations.blocked(me)) throw new AppError('Too many failed attempts. Try again in 15 minutes.', 429)
  if (!(await bcrypt.compare(password, req.user.password))) {
    confirmations.hit(me)
    throw new AppError('That password is not correct', 403)
  }
  confirmations.clear(me)
  const user = await db.users.get(req.params.id)
  if (!user) throw new AppError('Account not found', 404)
  // Also means that there is always at least one admin left
  if (user.id === me) throw new AppError('You cannot change your own access', 403)

  const changes = {}
  if (role !== undefined) {
    if (!Object.hasOwn(ROLES, role)) throw new AppError('Unknown role', 400)
    changes.role = role
  }
  if (isActive !== undefined) changes.isActive = isActive
  if (!Object.keys(changes).length) throw new AppError('Nothing to change', 400)
  const updated = await db.users.update(user.id, changes)
  await endAllSessions(user.id)
  await audit(req, 'user.updated', user.id, `${user.email}: ${JSON.stringify(changes)}`)
  res.json({ success: true, message: 'Access updated', data: summary(updated) })
})

// GET /api/admin/sos: shows where people were, so each look is recorded
export const listSos = asyncHandler(async (req, res) => {
  const people = new Map((await db.users.find()).map(u => [u.id, `${u.firstName} ${u.lastName}`]))
  const data = (await db.sosAlerts.find()).slice(0, 100).map(a => ({ ...a, name: people.get(a.userId) ?? 'Not logged in' }))
  await audit(req, 'sos.viewed', 'list', `${data.length} alerts`)
  res.json({ success: true, data })
})

// GET /api/admin/audit
export const listAudit = asyncHandler(async (req, res) => {
  res.json({ success: true, data: (await db.auditLogs.find()).slice(0, 200) })
})
