export const rupees = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`

// Dates are 'YYYY-MM-DD' strings everywhere, read as local days
export const toDay = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
export const fromDay = (day) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d) }
export const today = () => toDay(new Date())
export const addDays = (day, count) => { const date = fromDay(day); date.setDate(date.getDate() + count); return toDay(date) }
export const daysBetween = (start, end) => Math.round((fromDay(end) - fromDay(start)) / 86400000)

export const shortDate = (day, withYear) =>
  fromDay(day).toLocaleDateString('en-IN', { weekday: withYear ? undefined : 'short', day: 'numeric', month: 'short', year: withYear ? 'numeric' : undefined })
export const dateRange = (start, end) => (!end || start === end ? shortDate(start) : `${shortDate(start)} – ${shortDate(end)}`)

export const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`
export const UNIT = { stay: 'night', experience: 'person', companion: 'day' }
export const KIND_PATH = { stay: '/stays', experience: '/experiences', companion: '/companions' }
export const listingPath = (listing) => `${KIND_PATH[listing.kind]}/${listing.id}`
export const showPhone = (phone) => (phone?.startsWith('+91') ? `+91 ${phone.slice(3, 8)} ${phone.slice(8)}` : phone)

export const CATEGORIES = {
  stay: ['Homestay', 'Heritage', 'Beach', 'Mountains', 'Houseboat', 'Farm', 'City', 'Camp'],
  experience: ['Food', 'Craft', 'Heritage walk', 'Nature', 'Adventure', 'Wellness'],
  companion: ['City guide', 'Trek guide', 'Women-led', 'Senior care', 'Family help']
}
