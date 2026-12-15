import { db } from '../store/index.js'
// Who did what with special rights. Nothing in the API can change or delete these.
export const audit = (req, action, target, details) =>
  db.auditLogs.insert({ actorId: String(req.user.id), actorEmail: req.user.email, action, target: String(target), details })
