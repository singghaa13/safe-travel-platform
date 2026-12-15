import { db } from '../store/index.js'
import { asyncHandler, AppError } from '../utils/errorHandler.js'
import { normalizePhone } from '../utils/phone.js'
import { today } from '../utils/dates.js'
import { withRatings, publicListing } from './listingController.js'
import { savePhoto } from '../middleware/upload.js'
import { endAllSessions, dropCookie } from '../security/sessions.js'
import { permissionsOf } from '../security/permissions.js'
import bcrypt from 'bcryptjs'

// What the browser may see about the signed-in user
export const publicUser = (user) => {
  // Listed by name, so that a new private field can never slip out
  const { id, firstName, lastName, email, phone, bio, emergencyContacts, wishlist } = user
  return { id, firstName, lastName, email, phone, bio, emergencyContacts, wishlist: wishlist ?? [], role: user.role, permissions: permissionsOf(user) }
}

const save = async (req, res, changes, message) => {
  const user = await db.users.update(String(req.user.id), changes)
  res.json({ success: true, message, data: publicUser(user) })
}

export const getProfile = (req, res) => res.json({ success: true, data: publicUser(req.user) })

export const updateProfile = asyncHandler(async (req, res) => {
  const changes = {}
  for (const key of ['firstName', 'lastName', 'bio']) if (req.body[key] !== undefined) changes[key] = req.body[key]
  if (req.body.phone !== undefined) {
    changes.phone = normalizePhone(req.body.phone)
    if (!changes.phone) throw new AppError('Enter a valid phone number', 400)
  }
  await save(req, res, changes, 'Profile saved')
})

// PUT /api/users/emergency-contacts  { contacts: [{ name, phone, relationship }] } (0 to 2)
export const updateEmergencyContacts = asyncHandler(async (req, res) => {
  const contacts = req.body.contacts.map(({ name, phone, relationship }) => {
    const number = normalizePhone(phone)
    if (typeof name !== 'string' || !name.trim()) throw new AppError('Enter a name for each contact', 400)
    if (!number) throw new AppError(`Enter a valid phone number for ${name.trim().slice(0, 50)}`, 400)
    return { name: name.trim().slice(0, 80), phone: number, relationship: String(relationship ?? '').trim().slice(0, 40) }
  })
  await save(req, res, { emergencyContacts: { primary: contacts[0], secondary: contacts[1] } }, 'Emergency contacts saved')
})

export const getWishlist = asyncHandler(async (req, res) => {
  const ids = req.user.wishlist ?? []
  const listings = (await db.listings.find()).filter(l => ids.includes(l.id))
  res.json({ success: true, data: (await withRatings(listings)).map(publicListing) })
})

// PUT /api/users/wishlist/:listingId  { saved: true | false }
export const setWishlist = asyncHandler(async (req, res) => {
  const { listingId } = req.params
  const others = (req.user.wishlist ?? []).filter(id => id !== listingId)
  if (req.body.saved && !(await db.listings.get(listingId))) throw new AppError('Listing not found', 404)
  if (others.length >= 200) throw new AppError('Your wishlist is full', 400)
  await save(req, res, { wishlist: req.body.saved ? [...others, listingId] : others }, req.body.saved ? 'Saved to your wishlist' : 'Removed from your wishlist')
})

// POST /api/users/photos: used for listing photos
export const uploadPhoto = asyncHandler(async (req, res) => {
  if (!Buffer.isBuffer(req.body)) throw new AppError('Choose a JPEG photo to upload', 400)
  res.status(201).json({ success: true, data: { url: await savePhoto(req.body) } })
})

// DELETE /api/users/account  { password }
export const deleteAccount = asyncHandler(async (req, res) => {
  if (!(await bcrypt.compare(String(req.body.password ?? ''), req.user.password))) throw new AppError('That password is not correct', 403)
  if (req.user.role === 'admin') throw new AppError('Ask another admin to remove your admin access first', 403)
  const id = String(req.user.id)
  const hosting = (await db.bookings.find({ ownerId: id, status: 'confirmed' })).filter(b => b.endDate >= today())
  if (hosting.length) throw new AppError('Guests have upcoming bookings with you. Cancel those first.', 409)
  for (const listing of await db.listings.find({ ownerId: id })) await db.reviews.removeWhere({ listingId: listing.id })
  for (const name of ['trips', 'bookings', 'reviews', 'sosAlerts']) await db[name].removeWhere({ userId: id })
  await db.listings.removeWhere({ ownerId: id })
  await db.users.remove(id)
  await endAllSessions(id)
  dropCookie(res)
  res.json({ success: true, message: 'Your account and its data have been deleted' })
})
