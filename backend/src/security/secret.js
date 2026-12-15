import fs from 'fs'
import path from 'path'
import { randomToken } from './sessions.js'

// The secret signs every login, and the one in config.env is public on GitHub.
// Production refuses to start with it. Development makes its own, once.
export const ensureSecret = (file) => {
  const secret = process.env.JWT_SECRET ?? ''
  if (secret.length >= 32 && !/^(your|change)/i.test(secret)) return
  if (process.env.NODE_ENV === 'production') throw new Error('Set JWT_SECRET to a private random value of at least 32 characters')
  if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, randomToken(), { mode: 0o600 })
  }
  process.env.JWT_SECRET = fs.readFileSync(file, 'utf8').trim()
}
