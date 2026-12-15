import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { createApp } from './app.js'
import { db, useMongo, useFile } from './store/index.js'
import { ensureSecret } from './security/secret.js'
import { seedSamples } from './data/seed.js'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
dotenv.config({ path: path.join(root, '.env') })
dotenv.config({ path: path.join(root, 'config.env') }) // fills in whatever .env leaves out

const PORT = process.env.PORT || 5000
// Only this computer can reach the API, unless you choose otherwise
const HOST = process.env.HOST || '127.0.0.1'

try { ensureSecret(path.join(root, 'data', 'jwt-secret')) } catch (error) {
  console.error(`❌ ${error.message}`)
  process.exit(1)
}

mongoose.set('strictQuery', true)
mongoose.set('sanitizeFilter', true) // a value like {"$ne": null} can never act as a query
try {
  // Fail fast, so that the app starts quickly when MongoDB is not running
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/safe-travel', { serverSelectionTimeoutMS: 3000 })
  useMongo()
  console.log('✅ Connected to MongoDB')
} catch {
  if (process.env.NODE_ENV === 'production') {
    console.error('❌ Could not connect to MongoDB')
    process.exit(1)
  }
  useFile(path.join(root, 'data', 'db.json'))
  console.log('📁 MongoDB is not running, so data is saved in backend/data/db.json. Everything still works.')
}

const added = await seedSamples()
if (added) console.log(`🌱 Added ${added} sample listings`)

// ADMIN_EMAIL makes an account that already exists an admin. Nobody can register
// that address while it is set, so it cannot be claimed by someone else first.
const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
if (adminEmail) {
  const account = await db.users.findOne({ email: adminEmail })
  if (!account) console.log(`⚠️  ADMIN_EMAIL: no account uses ${adminEmail}. Clear it, register, then set it again.`)
  else if (account.role !== 'admin') { await db.users.update(account.id, { role: 'admin' }); console.log(`🔐 ${adminEmail} is now an admin`) }
}

// Where people pressed SOS is only kept for 30 days
for (const alert of await db.sosAlerts.find()) if (Date.now() - new Date(alert.createdAt) > 30 * 86400000) await db.sosAlerts.remove(alert.id)
for (const session of await db.sessions.find()) if (new Date(session.expiresAt) < new Date()) await db.sessions.remove(session.id)

createApp().listen(PORT, HOST, () => {
  console.log(`🚀 Safe Travel API: http://localhost:${PORT}/health`)
}).on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `❌ Port ${PORT} is already in use. Is the backend already running?` : error)
  process.exit(1)
})
