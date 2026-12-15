import mongoose from 'mongoose'

const sosAlertSchema = new mongoose.Schema({
  userId: { type: String, default: null },
  latitude: { type: Number, min: -90, max: 90 },
  longitude: { type: Number, min: -180, max: 180 }
}, { timestamps: true })

export default mongoose.model('SosAlert', sosAlertSchema)
