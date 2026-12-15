import { destinations } from './destinations.js'
import { addDays, daysBetween } from '../utils/dates.js'

const SLOTS = [['09:00', 'morning'], ['14:00', 'afternoon'], ['18:00', 'evening']]

export const findDestination = (name) => {
  const wanted = name.trim().toLowerCase()
  const match = Object.keys(destinations).find(city => wanted === city.toLowerCase() || wanted.split(/[\s,]+/).includes(city.toLowerCase()))
  return match ? { city: match, ...destinations[match] } : null
}

// Rule-based, not AI: fills each day from the places we hold for the city,
// putting the traveller's interests first and never repeating a place.
export const buildDays = ({ destination, startDate, endDate, interests = [] }) => {
  const place = findDestination(destination)
  const count = daysBetween(startDate, endDate) + 1
  const pool = (place?.places ?? [])
    .map(([text, interest, slot, tip], order) => ({ text, slot, tip, order, liked: interests.includes(interest) }))
    .sort((a, b) => b.liked - a.liked || a.order - b.order)

  // At altitude the first day has to be a rest day, whatever the interests are.
  if (place?.city === 'Leh') {
    const rest = pool.findIndex(p => p.text.startsWith('Rest day'))
    pool.unshift(...pool.splice(rest, 1))
  }

  return Array.from({ length: count }, (_, index) => {
    const items = []
    const restDay = place?.city === 'Leh' && index === 0
    for (const [time, slot] of SLOTS) {
      if (restDay && slot !== 'morning') continue
      const found = pool.findIndex(p => p.slot === slot)
      if (found < 0) continue
      const [{ text, tip }] = pool.splice(found, 1)
      items.push({ time, text, tip })
    }
    return { date: addDays(startDate, index), items }
  })
}
