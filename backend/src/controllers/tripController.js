import { db } from '../store/index.js'
import { asyncHandler, AppError } from '../utils/errorHandler.js'
import { isDay, today, daysBetween } from '../utils/dates.js'
import { buildDays, findDestination } from '../data/itinerary.js'
import { destinations as places } from '../data/destinations.js'

const getOwn = async (req) => {
  const trip = await db.trips.get(req.params.id)
  if (!trip || trip.userId !== String(req.user.id)) throw new AppError('Trip not found', 404)
  return trip
}

const checkDates = (startDate, endDate) => {
  if (!isDay(startDate) || !isDay(endDate)) throw new AppError('Choose your dates', 400)
  if (endDate < startDate) throw new AppError('The end date must be after the start date', 400)
  if (daysBetween(startDate, endDate) > 29) throw new AppError('Plan 30 days at most', 400)
}

// GET /api/trips/destinations (public)
export const getDestinations = (req, res) => {
  res.json({ success: true, data: Object.entries(places).map(([city, { state }]) => ({ city, state })) })
}

// POST /api/trips
export const createTrip = asyncHandler(async (req, res) => {
  const { destination, startDate, endDate, travelers, budget, tripType, interests, notes } = req.body
  checkDates(startDate, endDate)
  if (startDate < today()) throw new AppError('That date has already passed', 400)
  const known = findDestination(destination)
  const trip = await db.trips.insert({
    userId: String(req.user.id),
    destination: known ? known.city : destination,
    startDate, endDate, travelers: Number(travelers), budget, tripType, interests, notes,
    days: buildDays({ destination, startDate, endDate, interests })
  })
  res.status(201).json({ success: true, message: 'Trip saved', data: trip })
})

export const getTrips = asyncHandler(async (req, res) => {
  const trips = await db.trips.find({ userId: String(req.user.id) })
  res.json({ success: true, data: trips.sort((a, b) => a.startDate.localeCompare(b.startDate)) })
})

export const getTripById = asyncHandler(async (req, res) => {
  const trip = await getOwn(req)
  res.json({ success: true, data: { ...trip, known: !!findDestination(trip.destination) } })
})

// PUT /api/trips/:id: the day plan and the notes
export const updateTrip = asyncHandler(async (req, res) => {
  const trip = await getOwn(req)
  const changes = {}
  if (req.body.notes !== undefined) changes.notes = req.body.notes
  if (req.body.days !== undefined) {
    if (req.body.days.length !== trip.days.length) throw new AppError('The days do not match this trip', 400)
    changes.days = trip.days.map((day, i) => ({
      date: day.date,
      items: (Array.isArray(req.body.days[i]?.items) ? req.body.days[i].items : []).slice(0, 20)
        .map(({ time, text, tip }) => ({ time: String(time ?? '').slice(0, 5), text: String(text ?? '').slice(0, 200), tip: String(tip ?? '').slice(0, 300) }))
        .filter(item => item.text.trim())
        .sort((a, b) => a.time.localeCompare(b.time))
    }))
  }
  const data = await db.trips.update(trip.id, changes)
  res.json({ success: true, message: 'Trip updated', data })
})

export const deleteTrip = asyncHandler(async (req, res) => {
  const trip = await getOwn(req)
  await db.trips.remove(trip.id)
  res.json({ success: true, message: 'Trip deleted' })
})
