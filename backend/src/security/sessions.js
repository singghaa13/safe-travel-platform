// Two tokens:
//   access   a JWT that lives 15 minutes and is only kept in the page's memory
//   refresh  a random value in an httpOnly cookie, which scripts cannot read
// Sessions are stored (as a hash), so logging out, suspending an account or
// changing a password ends access at once and not when a token expires.
import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { db } from '../store/index.js'
import { oneAtATime } from '../utils/queue.js'

const ACCESS_SECONDS = 15 * 60
const SESSION_MS = 14 * 24 * 60 * 60 * 1000
const GRACE_MS = 30 * 1000 // two tabs may refresh at the same moment
const COOKIE = 'st_refresh'

export const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex')
export const randomToken = () => crypto.randomBytes(32).toString('base64url')

const cookieOptions = () => ({ httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/api/auth' })
const sendCookie = (res, token) => res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: SESSION_MS })
export const dropCookie = (res) => res.clearCookie(COOKIE, cookieOptions())

const readCookie = (req) => {
  const found = (req.headers.cookie ?? '').split(';').map(part => part.trim()).find(part => part.startsWith(`${COOKIE}=`))
  return found?.slice(COOKIE.length + 1) || null
}

const accessToken = (userId, sessionId) =>
  jwt.sign({ sid: sessionId }, process.env.JWT_SECRET, { algorithm: 'HS256', subject: userId, expiresIn: ACCESS_SECONDS })

export const startSession = async (res, userId) => {
  const refresh = randomToken()
  const session = await db.sessions.insert({ userId, tokenHash: sha256(refresh), expiresAt: new Date(Date.now() + SESSION_MS) })
  sendCookie(res, refresh)
  return accessToken(userId, session.id)
}

const activeUser = async (userId) => {
  const user = await db.users.get(userId)
  return user && user.isActive !== false ? user : null
}

// Returns { user, token }, or null when the visitor has to log in again
export const refreshSession = (req, res) => {
  const refresh = readCookie(req)
  return refresh ? oneAtATime(sha256(refresh), () => rotate(res, sha256(refresh))) : null
}

const rotate = async (res, hash) => {
  let session = await db.sessions.findOne({ tokenHash: hash })
  if (!session) {
    // A token that was already replaced. Right after the change that is another
    // tab. Later it means that somebody copied it, so the session ends for both.
    session = await db.sessions.findOne({ previousHash: hash })
    if (!session) return null
    if (Date.now() - new Date(session.rotatedAt).getTime() > GRACE_MS) {
      await db.sessions.remove(session.id)
      return null
    }
  } else {
    const next = randomToken()
    await db.sessions.update(session.id, { tokenHash: sha256(next), previousHash: hash, rotatedAt: new Date() })
    sendCookie(res, next)
  }
  const user = new Date(session.expiresAt) > new Date() ? await activeUser(session.userId) : null
  if (!user) { await db.sessions.remove(session.id); return null }
  return { user, token: accessToken(user.id, session.id) }
}

export const endSession = async (req, res) => {
  const refresh = readCookie(req)
  if (refresh) await db.sessions.removeWhere({ tokenHash: sha256(refresh) })
  dropCookie(res)
}
export const endAllSessions = (userId) => db.sessions.removeWhere({ userId })

// The account behind an access token, or null
export const userFromRequest = async (req) => {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) return null
  let claims
  try { claims = jwt.verify(header.slice(7), process.env.JWT_SECRET, { algorithms: ['HS256'] }) } catch { return null }
  if (typeof claims.sid !== 'string' || typeof claims.sub !== 'string') return null
  const session = await db.sessions.get(claims.sid)
  return session?.userId === claims.sub ? activeUser(claims.sub) : null
}
