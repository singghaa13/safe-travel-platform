import mongoose from 'mongoose'

const sessionSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  tokenHash: { type: String, required: true, index: true },
  previousHash: { type: String, index: true },
  rotatedAt: Date,
  expiresAt: { type: Date, required: true, index: { expires: 0 } } // MongoDB deletes it after this
}, { timestamps: true })

export default mongoose.model('Session', sessionSchema)
