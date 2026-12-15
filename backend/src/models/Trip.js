import mongoose from 'mongoose'

const day = { type: String, match: /^\d{4}-\d{2}-\d{2}$/ }

const tripSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  destination: { type: String, required: true, trim: true, maxlength: 80 },
  startDate: { ...day, required: true },
  endDate: { ...day, required: true },
  travelers: { type: Number, required: true, min: 1, max: 20 },
  budget: { type: Number, min: 0 }, // rupees, whole trip
  tripType: { type: String, enum: ['solo', 'couple', 'family', 'friends', 'seniors'], default: 'solo' },
  interests: [String],
  notes: { type: String, maxlength: 1000 },
  days: [{
    _id: false,
    date: String,
    items: [{ _id: false, time: String, text: String, tip: String }]
  }]
}, { timestamps: true })

export default mongoose.model('Trip', tripSchema)
