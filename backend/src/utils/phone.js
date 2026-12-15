// Accepts "98765 43210", "098765-43210", "+91 98765 43210" or any full
// international number. Returns +<digits>, or null when it is not a phone number.
export const normalizePhone = (value) => {
  if (typeof value !== 'string') return null
  const trimmed = value.replace(/[\s\-().]/g, '')
  if (/^(\+?91|0)?[6-9]\d{9}$/.test(trimmed)) return `+91${trimmed.slice(-10)}`
  if (/^\+[1-9]\d{7,14}$/.test(trimmed)) return trimmed
  return null
}
