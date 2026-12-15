// One small data API with two back ends:
//   - MongoDB, when the server can reach it
//   - a JSON file (backend/data/db.json), when it cannot
// Every feature works the same way on both, and both validate with the same
// Mongoose schemas. Controllers only ever talk to `db`.
import fs from 'fs'
import path from 'path'
import mongoose from 'mongoose'
import User from '../models/User.js'
import Listing from '../models/Listing.js'
import Booking from '../models/Booking.js'
import Review from '../models/Review.js'
import Trip from '../models/Trip.js'
import SosAlert from '../models/SosAlert.js'
import Session from '../models/Session.js'
import AuditLog from '../models/AuditLog.js'

const models = { users: User, listings: Listing, bookings: Booking, reviews: Review, trips: Trip, sosAlerts: SosAlert, sessions: Session, auditLogs: AuditLog }

export const db = {}
export const storage = { mode: null }

// Plain object with a string `id`
const clean = (doc) => {
  if (!doc) return null
  const { _id, __v, ...rest } = doc
  return { id: String(_id), ...rest }
}

class MongoCollection {
  constructor(Model) { this.Model = Model }
  async find(filter = {}) { return (await this.Model.find(filter).sort({ createdAt: -1 }).lean()).map(clean) }
  async findOne(filter) { return clean(await this.Model.findOne(filter).lean()) }
  async get(id) { return mongoose.isValidObjectId(id) ? clean(await this.Model.findById(id).lean()) : null }
  async insert(data) { return clean((await this.Model.create(data)).toObject()) }
  async update(id, changes) {
    const doc = mongoose.isValidObjectId(id) ? await this.Model.findById(id) : null
    if (!doc) return null
    doc.set(changes)
    await doc.save()
    return clean(doc.toObject())
  }
  async remove(id) { await this.Model.findByIdAndDelete(id) }
  async removeWhere(filter) { await this.Model.deleteMany(filter) }
}

class FileCollection {
  constructor(Model, rows, save) { this.Model = Model; this.rows = rows; this.save = save }
  // Copies, so that callers can never change stored data by accident
  match(filter) {
    const wanted = Object.entries(filter)
    return this.rows.filter(row => wanted.every(([key, value]) => row[key] === value))
  }
  async find(filter = {}) {
    return structuredClone(this.match(filter)).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
  }
  async findOne(filter) { return structuredClone(this.match(filter)[0] ?? null) }
  async get(id) { return this.findOne({ id }) }
  async validated(data) {
    const doc = new this.Model(data)
    await doc.validate()
    return JSON.parse(JSON.stringify(clean(doc.toObject())))
  }
  async insert(data) {
    const now = new Date().toISOString()
    const row = await this.validated({ ...data, createdAt: now, updatedAt: now })
    this.rows.push(row)
    this.save()
    return structuredClone(row)
  }
  async update(id, changes) {
    const index = this.rows.findIndex(row => row.id === id)
    if (index < 0) return null
    const { id: _id, ...current } = this.rows[index]
    const row = await this.validated({ ...current, ...changes, _id, updatedAt: new Date().toISOString() })
    this.rows[this.rows.findIndex(r => r.id === id)] = row
    this.save()
    return structuredClone(row)
  }
  async remove(id) { await this.removeWhere({ id }) }
  async removeWhere(filter) {
    const gone = new Set(this.match(filter))
    for (let i = this.rows.length - 1; i >= 0; i--) if (gone.has(this.rows[i])) this.rows.splice(i, 1)
    this.save()
  }
}

export const useMongo = () => {
  for (const [name, Model] of Object.entries(models)) db[name] = new MongoCollection(Model)
  storage.mode = 'mongodb'
}

// On Windows, OneDrive and antivirus programs lock a file for a moment after it
// changes, and replacing it then fails. Try again for up to half a second, then
// write into the existing file instead.
const replaceFile = (from, to) => {
  for (let attempt = 0; attempt < 10; attempt++) {
    try { return fs.renameSync(from, to) } catch (error) {
      if (!['EPERM', 'EACCES', 'EBUSY'].includes(error.code)) throw error
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50)
    }
  }
  fs.copyFileSync(from, to)
}

export const useFile = (file) => {
  const data = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const save = () => {
    // Write then rename, so a crash cannot leave half a file behind
    fs.writeFileSync(`${file}.tmp`, JSON.stringify(data, null, 2), { mode: 0o600 })
    replaceFile(`${file}.tmp`, file)
  }
  for (const [name, Model] of Object.entries(models)) {
    data[name] ??= []
    db[name] = new FileCollection(Model, data[name], save)
  }
  storage.mode = 'file'
}
