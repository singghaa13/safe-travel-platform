// Counts in memory, which suits one server process. Running several needs a
// shared store such as Redis.
const all = new Set()
setInterval(() => {
  const now = Date.now()
  for (const hits of all) for (const [key, entry] of hits) if (entry.resets <= now) hits.delete(key)
}, 60_000).unref()

export const createCounter = (max, windowMs) => {
  const hits = new Map()
  all.add(hits)
  const live = (key) => { const entry = hits.get(key); return entry && entry.resets > Date.now() ? entry : null }
  return {
    blocked: (key) => (live(key)?.count ?? 0) >= max,
    hit: (key) => {
      const entry = live(key) ?? { count: 0, resets: Date.now() + windowMs }
      entry.count++
      hits.set(key, entry)
      return { over: entry.count > max, retryAfter: Math.ceil((entry.resets - Date.now()) / 1000) }
    },
    clear: (key) => hits.delete(key)
  }
}

export const rateLimit = ({ max, minutes, by = (req) => req.ip }) => {
  const counter = createCounter(max, minutes * 60_000)
  return (req, res, next) => {
    const { over, retryAfter } = counter.hit(by(req))
    if (!over) return next()
    res.set('Retry-After', String(retryAfter)).status(429).json({ success: false, message: 'Too many requests. Please wait a little and try again.' })
  }
}
export const perUser = (req) => String(req.user?.id ?? req.ip)
