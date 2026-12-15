// Role-based access control. A role is a list of permissions, and every private
// route names the permission it needs. Being allowed to use a route is only the
// first check: controllers also make sure that "own" data belongs to the caller.
const user = ['profile:own', 'booking:own', 'trip:own', 'listing:own', 'review:create']
const moderator = [...user, 'listing:moderate', 'review:moderate']
const admin = [...moderator, 'user:read', 'user:manage', 'sos:read', 'audit:read']

export const ROLES = { user, moderator, admin }

// Unknown roles get nothing
export const permissionsOf = (account) => (Object.hasOwn(ROLES, account?.role ?? '') ? ROLES[account.role] : [])
export const can = (account, permission) => permissionsOf(account).includes(permission)

export const requirePermission = (permission) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Please log in' })
  if (!can(req.user, permission)) return res.status(403).json({ success: false, message: 'Your account is not allowed to do this' })
  next()
}
