import { userFromRequest } from './sessions.js'

// Private by default: a route that is not on this list needs a valid login, even
// if somebody forgets to protect it.
const PUBLIC = [
  ['POST', /^\/auth\/(register|login|refresh-token|logout|forgot-password|reset-password)$/],
  ['GET', /^\/listings$/],
  ['GET', /^\/listings\/(?!mine$)[^/]+$/i],
  ['GET', /^\/trips\/destinations$/],
  ['POST', /^\/sos$/]
]
export const isPublic = (method, path) => PUBLIC.some(([m, pattern]) => m === (method === 'HEAD' ? 'GET' : method) && pattern.test(path))

export const guard = async (req, res, next) => {
  try {
    req.user = await userFromRequest(req)
    if (req.user || isPublic(req.method, req.path)) return next()
    res.status(401).json({ success: false, message: 'Please log in' })
  } catch (error) { next(error) }
}

// The only requests that rely on a cookie are refresh and log out. Other
// websites cannot add this header, so they cannot trigger either.
export const requireAppHeader = (req, res, next) => {
  if (req.get('X-Requested-With') === 'SafeTravel') return next()
  res.status(403).json({ success: false, message: 'Request refused' })
}
