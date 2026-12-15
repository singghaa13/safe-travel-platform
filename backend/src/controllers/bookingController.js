import { db } from '../store/index.js'
import { asyncHandler, AppError } from '../utils/errorHandler.js'
import { oneAtATime } from '../utils/queue.js'
import { isDay, today, addDays, daysBetween } from '../utils/dates.js'

// Nights for a stay, people for an experience, days for a companion
export const unitsFor = (kind, startDate, endDate, guests) => {
  if (kind === 'stay') return daysBetween(startDate, endDate)
  if (kind === 'companion') return daysBetween(startDate, endDate) + 1
  return guests
}

// `bookings` are the confirmed bookings of this listing
export const clashes = (listing, bookings, startDate, endDate, guests) => {
  if (listing.kind === 'experience') {
    const taken = bookings.filter(b => b.startDate === startDate).reduce((sum, b) => sum + b.guests, 0)
    return taken + guests > listing.capacity
  }
  // A stay frees up on its check-out day. A companion works on the last day too.
  return listing.kind === 'stay'
    ? bookings.some(b => b.startDate < endDate && startDate < b.endDate)
    : bookings.some(b => b.startDate <= endDate && startDate <= b.endDate)
}

// POST /api/bookings
export const createBooking = asyncHandler(async (req, res) => {
  const { listingId, startDate, note } = req.body
  const guests = Number(req.body.guests)
  const listing = await db.listings.get(listingId)
  if (!listing || listing.verificationStatus === 'rejected') throw new AppError('Listing not found', 404)
  const userId = String(req.user.id)
  if (listing.ownerId === userId) throw new AppError('You cannot book your own listing', 400)

  const endDate = listing.kind === 'experience' ? startDate : req.body.endDate
  if (!isDay(startDate) || !isDay(endDate)) throw new AppError('Choose your dates', 400)
  if (startDate < today()) throw new AppError('That date has already passed', 400)
  if (startDate > addDays(today(), 365)) throw new AppError('Bookings open one year ahead', 400)
  if (listing.kind === 'stay' ? endDate <= startDate : endDate < startDate) throw new AppError('The end date must be after the start date', 400)
  if (daysBetween(startDate, endDate) > 90) throw new AppError('Bookings can be 90 days at most', 400)
  if (guests > listing.capacity) throw new AppError(`This is for ${listing.capacity} people at most`, 400)

  // Two people pressing "Book" at the same moment cannot both get the dates
  const booking = await oneAtATime(listing.id, async () => {
    const existing = await db.bookings.find({ listingId: listing.id, status: 'confirmed' })
    if (clashes(listing, existing, startDate, endDate, guests)) {
      throw new AppError(listing.kind === 'experience' ? 'Not enough places left on that day' : 'Those dates are already booked', 409)
    }
    const units = unitsFor(listing.kind, startDate, endDate, guests)
    return db.bookings.insert({
      userId,
      guestName: `${req.user.firstName} ${req.user.lastName}`,
      guestPhone: req.user.phone,
      listingId: listing.id,
      kind: listing.kind,
      title: listing.kind === 'companion' ? listing.hostName : listing.title,
      city: listing.city,
      ownerId: listing.ownerId,
      startDate, endDate, guests, note,
      unitPrice: listing.price, units, total: units * listing.price // always priced here, never by the browser
    })
  })
  res.status(201).json({ success: true, message: 'Booking confirmed', data: forGuest(booking) })
})

const forGuest = ({ ownerId, ...booking }) => booking

const withListing = async (bookings) => {
  const listings = new Map((await db.listings.find()).map(l => [l.id, l]))
  return bookings.map(b => {
    const l = listings.get(b.listingId)
    return { ...forGuest(b), listing: l ? { id: l.id, scene: l.scene, tone: l.tone, images: l.images, hostName: l.hostName } : null }
  })
}

// GET /api/bookings
export const myBookings = asyncHandler(async (req, res) => {
  const userId = String(req.user.id)
  const reviewed = new Set((await db.reviews.find({ userId })).map(r => r.listingId))
  const bookings = await withListing(await db.bookings.find({ userId }))
  res.json({
    success: true,
    data: bookings.map(b => ({
      ...b,
      canReview: b.status === 'confirmed' && !!b.listing && b.startDate <= today() && !reviewed.has(b.listingId),
      canCancel: b.status === 'confirmed' && b.startDate > today()
    }))
  })
})

// GET /api/bookings/hosting: bookings made on my listings
export const hostingBookings = asyncHandler(async (req, res) => {
  const data = (await db.bookings.find({ ownerId: String(req.user.id) })).map(({ userId, guestPhone, ...b }) => ({
    ...b,
    // A guest's number is only shared while the host needs it
    guestPhone: b.status === 'confirmed' && b.endDate >= today() ? guestPhone : null,
    canCancel: b.status === 'confirmed' && b.startDate > today()
  }))
  res.json({ success: true, data })
})

// PATCH /api/bookings/:id/cancel: the guest or the host
export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await db.bookings.get(req.params.id)
  const userId = String(req.user.id)
  if (!booking || (booking.userId !== userId && booking.ownerId !== userId)) throw new AppError('Booking not found', 404)
  if (booking.status === 'cancelled') throw new AppError('This booking is already cancelled', 409)
  if (booking.startDate <= today()) throw new AppError('A booking that has started cannot be cancelled here', 409)
  const data = await db.bookings.update(booking.id, { status: 'cancelled' })
  res.json({ success: true, message: 'Booking cancelled', data: { id: data.id, status: data.status } })
})
