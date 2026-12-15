import mongoose from 'mongoose'

const day = { type: String, match: /^\d{4}-\d{2}-\d{2}$/ }

const bookingSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  guestName: String,
  guestPhone: String,
  listingId: { type: String, required: true },
  kind: { type: String, required: true },
  title: { type: String, required: true },
  city: String,
  ownerId: { type: String, default: null },
  // Stays: check-out day (not slept). Companions: last day. Experiences: same as startDate.
  startDate: { ...day, required: true },
  endDate: { ...day, required: true },
  guests: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true },
  units: { type: Number, required: true },
  total: { type: Number, required: true },
  note: { type: String, maxlength: 500 },
  status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' }
}, { timestamps: true })

export default mongoose.model('Booking', bookingSchema)
