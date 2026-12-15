import { db } from '../store/index.js'
import { asyncHandler, AppError } from '../utils/errorHandler.js'
import { isDay, today, addDays } from '../utils/dates.js'
import { can } from '../security/permissions.js'
import { clashes } from './bookingController.js'

const EDITABLE = ['title', 'description', 'city', 'state', 'category', 'price', 'capacity', 'bedrooms', 'durationHours',
  'languages', 'amenities', 'safety', 'womenFriendly', 'stepFree', 'scene', 'tone', 'images']
const pick = (body) => Object.fromEntries(EDITABLE.filter(key => body[key] !== undefined).map(key => [key, body[key]]))

// What anybody may see. Account ids of hosts stay on the server.
export const publicListing = ({ ownerId, ...listing }) => listing

export const withRatings = async (listings) => {
  const reviews = await db.reviews.find()
  return listings.map(listing => {
    const own = reviews.filter(review => review.listingId === listing.id)
    const rating = own.length ? own.reduce((sum, review) => sum + review.rating, 0) / own.length : null
    return { ...listing, rating: rating && Math.round(rating * 10) / 10, reviewCount: own.length }
  })
}

// Only images that were uploaded to this server may be attached to a listing
const checkImages = (images) => {
  if (images === undefined) return
  if (!Array.isArray(images) || images.length > 8 || images.some(url => !/^\/uploads\/[\w-]+\.(jpg)$/.test(url))) {
    throw new AppError('Photos must be uploaded here, 8 at most', 400)
  }
}

const getOwn = async (req) => {
  const listing = await db.listings.get(req.params.id)
  if (!listing) throw new AppError('Listing not found', 404)
  if (listing.ownerId !== String(req.user.id)) throw new AppError('You can only change your own listings', 403)
  return listing
}

// GET /api/listings
export const searchListings = asyncHandler(async (req, res) => {
  const text = (key) => (typeof req.query[key] === 'string' ? req.query[key].trim() : '')
  const number = (key) => (text(key) && Number.isFinite(Number(text(key))) ? Number(text(key)) : null)
  const q = text('q').toLowerCase()
  const [minPrice, maxPrice, guests] = ['minPrice', 'maxPrice', 'guests'].map(number)
  const checkIn = text('checkIn')
  const checkOut = text('checkOut')

  let listings = await db.listings.find(text('kind') ? { kind: text('kind') } : {})
  listings = listings.filter(l =>
    l.verificationStatus !== 'rejected' &&
    (!q || q.split(/[\s,]+/).filter(Boolean).every(word =>
      [l.title, l.city, l.state, l.category, l.hostName].join(' ').toLowerCase().includes(word))) &&
    (!text('category') || l.category === text('category')) &&
    (!text('language') || l.languages?.includes(text('language'))) &&
    (minPrice === null || l.price >= minPrice) &&
    (maxPrice === null || l.price <= maxPrice) &&
    (guests === null || l.capacity >= guests) &&
    (text('womenFriendly') !== 'true' || l.womenFriendly) &&
    (text('stepFree') !== 'true' || l.stepFree) &&
    (text('verified') !== 'true' || l.verificationStatus === 'verified')
  )

  if (isDay(checkIn)) {
    const bookings = await db.bookings.find({ status: 'confirmed' })
    listings = listings.filter(l => {
      const end = l.kind === 'experience' ? checkIn : isDay(checkOut) && checkOut > checkIn ? checkOut : addDays(checkIn, 1)
      return !clashes(l, bookings.filter(b => b.listingId === l.id), checkIn, end, guests ?? 1)
    })
  }

  listings = await withRatings(listings)
  const sorters = {
    priceLow: (a, b) => a.price - b.price,
    priceHigh: (a, b) => b.price - a.price,
    rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0)
  }
  if (sorters[text('sort')]) listings.sort(sorters[text('sort')])
  res.json({ success: true, count: listings.length, data: listings.map(publicListing) })
})

// GET /api/listings/:id
export const getListing = asyncHandler(async (req, res) => {
  const listing = await db.listings.get(req.params.id)
  const own = !!listing?.ownerId && listing.ownerId === String(req.user?.id)
  if (!listing || (listing.verificationStatus === 'rejected' && !own && !can(req.user, 'listing:moderate'))) throw new AppError('Listing not found', 404)
  const [full] = await withRatings([listing])
  const reviews = (await db.reviews.find({ listingId: listing.id })).map(({ userId, ...review }) => review)
  const bookings = (await db.bookings.find({ listingId: listing.id, status: 'confirmed' })).filter(b => b.endDate >= today())
  res.json({
    success: true,
    data: {
      ...publicListing(full),
      own,
      reviews,
      // Dates only: never who booked
      booked: listing.kind === 'experience' ? [] : bookings.map(b => ({ startDate: b.startDate, endDate: b.endDate }))
    }
  })
})

// GET /api/listings/mine
export const myListings = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await withRatings(await db.listings.find({ ownerId: String(req.user.id) })) })
})

// POST /api/listings
export const createListing = asyncHandler(async (req, res) => {
  checkImages(req.body.images)
  const listing = await db.listings.insert({
    ...pick(req.body),
    kind: req.body.kind,
    ownerId: String(req.user.id),
    hostName: `${req.user.firstName} ${req.user.lastName}`
  })
  res.status(201).json({ success: true, message: 'Your listing is live', data: listing })
})

// PUT /api/listings/:id
export const updateListing = asyncHandler(async (req, res) => {
  const listing = await getOwn(req)
  checkImages(req.body.images)
  // An edited listing has to be checked again
  const data = await db.listings.update(listing.id, { ...pick(req.body), verificationStatus: 'pending' })
  res.json({ success: true, message: 'Listing updated', data })
})

// DELETE /api/listings/:id
export const deleteListing = asyncHandler(async (req, res) => {
  const listing = await getOwn(req)
  const upcoming = (await db.bookings.find({ listingId: listing.id, status: 'confirmed' })).filter(b => b.endDate >= today())
  if (upcoming.length) throw new AppError('This listing has upcoming bookings. Cancel them first.', 409)
  await db.listings.remove(listing.id)
  await db.reviews.removeWhere({ listingId: listing.id })
  res.json({ success: true, message: 'Listing deleted' })
})

// POST /api/listings/:id/reviews: only people whose booking has started, once each
export const addReview = asyncHandler(async (req, res) => {
  const userId = String(req.user.id)
  const listingId = req.params.id
  const bookings = await db.bookings.find({ listingId, userId, status: 'confirmed' })
  if (!bookings.some(b => b.startDate <= today())) {
    throw new AppError('You can review this after your booking starts', 403)
  }
  if (await db.reviews.findOne({ listingId, userId })) throw new AppError('You have already reviewed this', 409)
  const review = await db.reviews.insert({
    listingId, userId, userName: req.user.firstName, rating: Number(req.body.rating), comment: req.body.comment
  })
  res.status(201).json({ success: true, message: 'Thank you for the review', data: review })
})

