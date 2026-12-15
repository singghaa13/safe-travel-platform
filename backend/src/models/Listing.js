import mongoose from 'mongoose'

export const KINDS = ['stay', 'experience', 'companion']
export const CATEGORIES = {
  stay: ['Homestay', 'Heritage', 'Beach', 'Mountains', 'Houseboat', 'Farm', 'City', 'Camp'],
  experience: ['Food', 'Craft', 'Heritage walk', 'Nature', 'Adventure', 'Wellness'],
  companion: ['City guide', 'Trek guide', 'Women-led', 'Senior care', 'Family help']
}
const SCENES = ['backwaters', 'mountains', 'haveli', 'beach', 'tea', 'dunes', 'lake', 'ghats', 'forest', 'city', 'ruins', 'river', 'street', 'food', 'craft', 'room']

// Stays, experiences and companions share one shape so that search, booking,
// reviews and the wishlist work the same way for all three.
const listingSchema = new mongoose.Schema({
  kind: { type: String, enum: KINDS, required: true },
  // null for the built-in sample listings
  ownerId: { type: String, default: null },
  hostName: { type: String, required: true, trim: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  city: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  category: {
    type: String,
    required: true,
    validate: {
      validator(value) { return CATEGORIES[this.kind]?.includes(value) },
      message: 'Choose a category that fits this type of listing'
    }
  },
  price: { type: Number, required: true, min: 1 }, // rupees per night, person or day
  capacity: { type: Number, required: true, min: 1, max: 50 },
  bedrooms: { type: Number, min: 0 },
  durationHours: { type: Number, min: 0 },
  languages: [String],
  amenities: [String],
  safety: [String],
  womenFriendly: { type: Boolean, default: false },
  stepFree: { type: Boolean, default: false },
  scene: { type: String, enum: SCENES, default: 'city' }, // illustration used when there are no photos
  tone: { type: String, enum: ['dawn', 'day', 'dusk', 'night'], default: 'day' },
  images: [String],
  verificationStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  sample: { type: Boolean, default: false }
}, { timestamps: true })

export default mongoose.model('Listing', listingSchema)
