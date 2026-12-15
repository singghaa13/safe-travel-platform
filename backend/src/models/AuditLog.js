import mongoose from 'mongoose'

const auditLogSchema = new mongoose.Schema({
  actorId: { type: String, required: true },
  actorEmail: { type: String, required: true },
  action: { type: String, required: true },
  target: { type: String, required: true },
  details: String
}, { timestamps: true })

export default mongoose.model('AuditLog', auditLogSchema)
