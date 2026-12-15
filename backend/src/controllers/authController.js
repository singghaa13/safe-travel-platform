import bcrypt from 'bcryptjs'
import { db } from '../store/index.js'
import { asyncHandler, AppError } from '../utils/errorHandler.js'
import { normalizePhone } from '../utils/phone.js'
import { publicUser } from './userController.js'
import { createCounter } from '../security/rateLimit.js'
import { dropCookie, endAllSessions, endSession, randomToken, refreshSession, sha256, startSession } from '../security/sessions.js'

const hash = (password) => bcrypt.hash(password, 12)

// Wrong passwords per email address. It counts unknown addresses as well, so
// being blocked does not reveal which addresses have an account.
const failures = createCounter(5, 15 * 60_000)
// Compared against when there is no account, so both cases take equally long
const NOBODY = bcrypt.hashSync(randomToken(), 12)

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password } = req.body
  const phone = normalizePhone(req.body.phone)
  if (!phone) throw new AppError('Enter a valid phone number', 400)
  const reserved = email === process.env.ADMIN_EMAIL?.trim().toLowerCase() // see promoteAdmin in index.js
  if (reserved || await db.users.findOne({ email })) throw new AppError('This email cannot be used. Do you already have an account?', 409)

  // Named one by one: anything else in the request, such as a role, is ignored
  const user = await db.users.insert({ firstName, lastName, email, phone, password: await hash(password) })
  const token = await startSession(res, user.id)
  res.status(201).json({ success: true, message: 'Welcome aboard', data: { user: publicUser(user), token } })
})

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body
  if (failures.blocked(email)) throw new AppError('Too many failed attempts. Try again in 15 minutes.', 429)
  const user = await db.users.findOne({ email })
  const correct = await bcrypt.compare(password, user?.password ?? NOBODY)
  if (!user || !correct) {
    failures.hit(email)
    throw new AppError('Email or password is incorrect', 401)
  }
  if (user.isActive === false) throw new AppError('This account has been suspended', 403)
  failures.clear(email)
  const updated = await db.users.update(user.id, { lastLogin: new Date() })
  const token = await startSession(res, user.id)
  res.json({ success: true, message: 'Login successful', data: { user: publicUser(updated), token } })
})

// POST /api/auth/refresh-token
export const refreshToken = asyncHandler(async (req, res) => {
  const session = await refreshSession(req, res)
  if (!session) {
    dropCookie(res)
    throw new AppError('Please log in again', 401)
  }
  res.json({ success: true, data: { user: publicUser(session.user), token: session.token } })
})

// POST /api/auth/logout
export const logout = asyncHandler(async (req, res) => {
  await endSession(req, res)
  res.json({ success: true, message: 'You are logged out' })
})

// POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await db.users.findOne({ email: req.body.email })
  if (user) {
    const token = randomToken()
    await db.users.update(user.id, { resetTokenHash: sha256(token), resetExpires: new Date(Date.now() + 60 * 60_000) })
    // TODO: send this by email. Until then it is only printed for the developer.
    if (process.env.NODE_ENV !== 'production') {
      console.log(`\n🔑 Password reset link for ${user.email}:\n   ${process.env.CORS_ORIGIN || 'http://localhost:3000'}/reset-password?token=${token}\n`)
    }
  }
  // Same answer either way, so that nobody can test which emails are registered
  res.json({ success: true, message: 'If that email has an account, a reset link has been created.' })
})

// POST /api/auth/reset-password
export const resetPassword = asyncHandler(async (req, res) => {
  const user = await db.users.findOne({ resetTokenHash: sha256(req.body.token) })
  if (!user || new Date(user.resetExpires) < new Date()) throw new AppError('This reset link has expired or was already used', 401)
  await db.users.update(user.id, { password: await hash(req.body.password), resetTokenHash: null, resetExpires: null })
  await endAllSessions(user.id) // logs out every device, including an intruder's
  failures.clear(user.email)
  res.json({ success: true, message: 'Password changed. You can log in now.' })
})
