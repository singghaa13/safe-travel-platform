import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import authRoutes from './routes/auth.js'
import listingRoutes from './routes/listings.js'
import bookingRoutes from './routes/bookings.js'
import tripRoutes from './routes/trips.js'
import userRoutes from './routes/users.js'
import adminRoutes from './routes/admin.js'
import { guard } from './security/guard.js'
import { rateLimit } from './security/rateLimit.js'
import { db } from './store/index.js'
import { UPLOAD_DIR } from './middleware/upload.js'
import { errorHandler, asyncHandler, notFound } from './utils/errorHandler.js'

export const createApp = ({ log = true } = {}) => {
  const app = express()
  app.disable('x-powered-by')
  // Set TRUST_PROXY=1 behind one reverse proxy, so that limits see real addresses
  if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY))
  app.use(helmet())
  app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:3000' }))
  if (log) app.use(morgan('dev'))
  app.use(express.json({ limit: '100kb' }))

  app.get('/health', (req, res) => {
    res.json({ status: 'OK' })
  })

  app.use('/uploads', express.static(UPLOAD_DIR, { index: false, dotfiles: 'ignore', setHeaders: (res) => res.set('Content-Security-Policy', "default-src 'none'; sandbox") }))

  app.use('/api', rateLimit({ max: 600, minutes: 1 }), guard, (req, res, next) => { res.set('Cache-Control', 'no-store'); next() })
  app.use('/api/auth', authRoutes)
  app.use('/api/listings', listingRoutes)
  app.use('/api/bookings', bookingRoutes)
  app.use('/api/trips', tripRoutes)
  app.use('/api/users', userRoutes)
  app.use('/api/admin', adminRoutes)

  // Keeps a record only. It does not contact the police or anyone else: the
  // app opens the phone dialer (112) and a message to the emergency contact.
  app.post('/api/sos', rateLimit({ max: 20, minutes: 10 }), asyncHandler(async (req, res) => {
    const { latitude, longitude } = req.body
    await db.sosAlerts.insert({ userId: req.user ? String(req.user.id) : null, latitude, longitude })
    console.log('🚨 SOS pressed') // no name or place: logs are read by more people than the database
    res.status(201).json({ success: true, message: 'Recorded. This does not call for help: dial 112.' })
  }))

  app.use(notFound)
  app.use(errorHandler)
  return app
}
