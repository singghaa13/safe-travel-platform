import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema({
  listingId: { type: String, required: true },
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true, maxlength: 1000 }
}, { timestamps: true })

export default mongoose.model('Review', reviewSchema)
