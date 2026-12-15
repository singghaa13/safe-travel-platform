import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  // Basic Information
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  
  // User Type and Role
  userType: {
    type: String,
    enum: ['traveler', 'companion', 'local'],
    default: 'traveler'
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'moderator'],
    default: 'user'
  },
  
  // Profile Information
  dateOfBirth: {
    type: Date
  },
  nationality: {
    type: String,
    trim: true
  },
  profileImage: {
    type: String
  },
  bio: {
    type: String,
    maxlength: [500, 'Bio cannot exceed 500 characters']
  },
  
  // Safety and Verification
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  verificationDocuments: [{
    type: {
      type: String,
      enum: ['id_card', 'passport', 'drivers_license', 'background_check']
    },
    url: String,
    verified: {
      type: Boolean,
      default: false
    },
    verifiedAt: Date,
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  
  // Safety Preferences
  safetyPreferences: {
    locationSharing: {
      type: Boolean,
      default: true
    },
    emergencyAlerts: {
      type: Boolean,
      default: true
    },
    safetyLevel: {
      type: String,
      enum: ['high', 'medium', 'standard'],
      default: 'standard'
    },
    notifications: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: true },
      push: { type: Boolean, default: true }
    },
    accessibility: {
      mobility: { type: Boolean, default: false },
      visual: { type: Boolean, default: false },
      hearing: { type: Boolean, default: false }
    }
  },
  
  // Emergency Contacts
  emergencyContacts: {
    primary: {
      name: { type: String, required: false },
      phone: { type: String, required: false },
      relationship: { type: String, required: false },
      email: String
    },
    secondary: {
      name: String,
      phone: String,
      relationship: String,
      email: String
    }
  },
  
  // Saved listings (ids)
  wishlist: [String],

  // Account Status
  lastLogin: {
    type: Date
  },
  // Password reset: only a hash of the link's token is kept
  resetTokenHash: String,
  resetExpires: Date,
  
  // Preferences
  preferences: {
    language: {
      type: String,
      default: 'en'
    },
    currency: {
      type: String,
      default: 'INR'
    },
    timezone: {
      type: String,
      default: 'Asia/Kolkata'
    },
    travelStyle: [{
      type: String,
      enum: ['budget', 'luxury', 'adventure', 'cultural', 'family', 'business']
    }]
  }
}, {
  timestamps: true
})

// Indexes for better query performance
// (email already has a unique index from the schema definition)
userSchema.index({ userType: 1 })
userSchema.index({ isVerified: 1 })

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`
})

// Virtual for account age
userSchema.virtual('accountAge').get(function() {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24))
})

// Ensure virtual fields are serialized
userSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.password
    delete ret.__v
    return ret
  }
})

const User = mongoose.model('User', userSchema)

export default User
