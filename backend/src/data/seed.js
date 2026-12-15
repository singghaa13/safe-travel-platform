import { db } from '../store/index.js'
import { sampleListings } from './sampleListings.js'

// Adds whichever samples are missing, so an interrupted first start is completed
export const seedSamples = async () => {
  const present = new Set((await db.listings.find({ sample: true })).map(l => l.title))
  const missing = sampleListings.filter(l => !present.has(l.title))
  for (const listing of missing) await db.listings.insert(listing)
  return missing.length
}
