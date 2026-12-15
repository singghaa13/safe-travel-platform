// Run with: npm test   (no MongoDB needed, uses a temporary data file)
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

process.env.JWT_SECRET = 'a-secret-that-only-these-tests-use-123456'
process.env.ADMIN_EMAIL = 'reserved@example.com'
const { useFile, db } = await import('../src/store/index.js')
const { seedSamples } = await import('../src/data/seed.js')
const { createApp } = await import('../src/app.js')
const { today, addDays } = await import('../src/utils/dates.js')

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'safe-travel-'))
let app, server, base
const call = async (method, url, { token, body, headers } = {}) => {
  const res = await fetch(base + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }), ...headers },
    body: body && JSON.stringify(body)
  })
  return { status: res.status, cookie: res.headers.getSetCookie()[0], ...(await res.json()) }
}
const join = async (name) => {
  const res = await call('POST', '/api/auth/register', { body: { firstName: name, lastName: 'Test', email: `${name.toLowerCase()}@example.com`, phone: '98765 43210', password: 'password1' } })
  assert.equal(res.status, 201, res.message)
  return { ...res.data, cookie: res.cookie }
}
const pair = (cookie) => cookie.split(';')[0]
const APP = { 'X-Requested-With': 'SafeTravel' }
const refresh = (cookie, headers = APP) => call('POST', '/api/auth/refresh-token', { headers: { ...headers, Cookie: pair(cookie) } })
let asha, ravi, admin, mod, stay, walk, guide
const day = (n) => addDays(today(), n)

before(async () => {
  useFile(path.join(dir, 'db.json'))
  await seedSamples()
  app = createApp({ log: false })
  server = app.listen(0)
  await new Promise(resolve => server.once('listening', resolve))
  base = `http://127.0.0.1:${server.address().port}`
  asha = await join('Asha')
  ravi = await join('Ravi')
  admin = await join('Admin')
  await db.users.update(admin.user.id, { role: 'admin' })
  mod = await join('Moda')
  await db.users.update(mod.user.id, { role: 'moderator' })
  stay = await db.listings.findOne({ kind: 'stay' })
  walk = await db.listings.findOne({ kind: 'experience' })
  guide = await db.listings.findOne({ kind: 'companion' })
})
after(() => { server.close(); server.closeAllConnections(); fs.rmSync(dir, { recursive: true }) })

test('passwords stay on the server, and wrong ones block for a while', async () => {
  assert.equal(JSON.stringify(asha.user).includes('$2'), false)
  assert.equal(asha.user.phone, '+919876543210')
  await join('Lock')
  for (const email of ['lock@example.com', 'nobody@example.com']) { // a real and an unknown address act the same
    const login = (password) => call('POST', '/api/auth/login', { body: { email, password } })
    for (let i = 0; i < 5; i++) assert.equal((await login('nope')).status, 401)
    assert.equal((await login('password1')).status, 429)
  }
})

test('nobody can register with extra rights or a reserved email', async () => {
  const body = { firstName: 'Eve', lastName: 'X', email: 'eve@example.com', phone: '9876543210', password: 'password1', role: 'admin', isActive: true, permissions: ['user:manage'] }
  const eve = await call('POST', '/api/auth/register', { body })
  assert.equal(eve.data.user.role, 'user')
  await call('PUT', '/api/users/profile', { token: eve.data.token, body: { firstName: 'Eve', role: 'admin' } })
  assert.equal((await db.users.get(eve.data.user.id)).role, 'user')
  assert.equal((await call('POST', '/api/auth/register', { body: { ...body, email: 'Reserved@example.com' } })).status, 409)
  assert.equal((await call('POST', '/api/auth/register', { body })).status, 409)
})

test('sessions: safe cookie, rotation, theft, log out', async () => {
  const sam = await join('Sam')
  assert.match(sam.cookie, /HttpOnly/)
  assert.match(sam.cookie, /SameSite=Strict/)
  assert.equal(sam.refreshToken, undefined)
  assert.equal((await refresh(sam.cookie, {})).status, 403) // another website cannot send our header
  const second = await refresh(sam.cookie)
  assert.equal(second.status, 200)
  assert.notEqual(pair(second.cookie), pair(sam.cookie))
  assert.equal((await refresh(sam.cookie)).status, 200) // another tab, moments later
  const session = await db.sessions.findOne({ userId: sam.user.id })
  await db.sessions.update(session.id, { rotatedAt: new Date(Date.now() - 60_000) })
  assert.equal((await refresh(sam.cookie)).status, 401) // an old copy, used later
  assert.equal((await refresh(second.cookie)).status, 401) // ends the session for everyone
  assert.equal((await call('GET', '/api/users/profile', { token: second.data.token })).status, 401)

  const again = await call('POST', '/api/auth/login', { body: { email: 'sam@example.com', password: 'password1' } })
  assert.equal((await call('POST', '/api/auth/logout', { headers: { ...APP, Cookie: pair(again.cookie) } })).status, 200)
  assert.equal((await call('GET', '/api/users/profile', { token: again.data.token })).status, 401) // at once
})

test('forged tokens are refused', async () => {
  const { default: jwt } = await import('jsonwebtoken')
  const { sid, sub } = jwt.decode(asha.token)
  const tries = [
    jwt.sign({ sid }, 'your-super-secret-jwt-key-here', { subject: sub }),
    jwt.sign({ sid }, '', { subject: sub, algorithm: 'none' }),
    jwt.sign({ sid }, process.env.JWT_SECRET, { subject: admin.user.id }), // somebody else's session
    jwt.sign({ sid }, process.env.JWT_SECRET, { subject: sub, expiresIn: -1 }),
    'x.y.z'
  ]
  for (const token of tries) assert.equal((await call('GET', '/api/users/profile', { token })).status, 401)
})

test('password reset works once and logs out every device', async () => {
  const user = await join('Reset')
  const lines = []
  const log = console.log
  console.log = (line) => lines.push(line)
  await call('POST', '/api/auth/forgot-password', { body: { email: 'reset@example.com' } })
  console.log = log
  const token = lines.join('').match(/token=(\S+)/)[1]
  assert.ok(!JSON.stringify(await db.users.get(user.user.id)).includes(token))
  const reset = () => call('POST', '/api/auth/reset-password', { body: { token, password: 'new-password' } })
  assert.equal((await reset()).status, 200)
  assert.equal((await reset()).status, 401)
  assert.equal((await call('GET', '/api/users/profile', { token: user.token })).status, 401)
  assert.equal((await call('POST', '/api/auth/login', { body: { email: 'reset@example.com', password: 'new-password' } })).status, 200)
})

// Reads the routes out of the running app, so a route added later is tested too
const allRoutes = () => {
  const found = []
  const walk = (stack, prefix) => stack.forEach(layer => {
    if (layer.route) for (const method of Object.keys(layer.route.methods)) found.push([method.toUpperCase(), prefix + layer.route.path])
    else if (layer.handle.stack) walk(layer.handle.stack, prefix + layer.regexp.source.replace('\\/?(?=\\/|$)', '').replace(/[\^\\]/g, ''))
  })
  walk(app._router.stack, '')
  return found.map(([method, path]) => [method, path.replace(/(.)\/$/, '$1').replace(/:\w+/g, '0'.repeat(24))])
}

test('every route is private unless it is on the public list', async () => {
  const open = ['GET /health', 'GET /api/listings', `GET /api/listings/${'0'.repeat(24)}`, 'GET /api/trips/destinations', 'POST /api/sos',
    ...['register', 'login', 'refresh-token', 'logout', 'forgot-password', 'reset-password'].map(name => `POST /api/auth/${name}`)]
  const routes = allRoutes()
  assert.ok(routes.length >= 35, `${routes.length} routes found`)
  const priv = routes.filter(([method, path]) => !open.includes(`${method} ${path}`))
  assert.equal(priv.length, routes.length - open.length)
  for (const [method, path] of priv) assert.equal((await call(method, path, { body: method === 'GET' ? undefined : {} })).status, 401, `${method} ${path}`)
  for (const path of ['/api/listings/MINE', '/api/listings/mine/', '/API/users/profile', '/api//users/profile']) assert.ok([401, 404].includes((await call('GET', path)).status), path)
})

test('roles: members and moderators cannot reach admin functions', async () => {
  const id = '0'.repeat(24)
  const status = async (who, method, path, body) => (await call(method, `/api/admin/${path}`, { token: who.token, body })).status
  for (const [method, path, body] of [['GET', 'listings'], ['PATCH', `listings/${id}`, { status: 'verified' }], ['DELETE', `reviews/${id}`]]) {
    assert.equal(await status(asha, method, path, body), 403, path)
    assert.notEqual(await status(mod, method, path, body), 403, path)
  }
  for (const [method, path, body] of [['GET', 'users'], ['PATCH', `users/${id}`, { role: 'admin', password: 'password1' }], ['GET', 'sos'], ['GET', 'audit']]) {
    assert.equal(await status(asha, method, path, body), 403, path)
    assert.equal(await status(mod, method, path, body), 403, path)
    assert.notEqual(await status(admin, method, path, body), 403, path)
  }
})

test('admins manage access with their password, and not their own', async () => {
  const tara = await join('Tara')
  const change = (id, body) => call('PATCH', `/api/admin/users/${id}`, { token: admin.token, body })
  assert.equal((await change(tara.user.id, { role: 'moderator', password: 'wrong' })).status, 403)
  assert.equal((await change(tara.user.id, { role: 'constructor', password: 'password1' })).status, 400)
  assert.equal((await change(admin.user.id, { role: 'user', password: 'password1' })).status, 403)
  assert.equal((await change(tara.user.id, { role: 'moderator', password: 'password1' })).status, 200)
  const login = () => call('POST', '/api/auth/login', { body: { email: 'tara@example.com', password: 'password1' } })
  const { data } = await login()
  assert.ok(data.user.permissions.includes('listing:moderate'))
  assert.equal((await change(tara.user.id, { isActive: false, password: 'password1' })).status, 200)
  assert.equal((await call('GET', '/api/users/profile', { token: data.token })).status, 401) // at once
  assert.equal((await login()).status, 403)
  const log = (await call('GET', '/api/admin/audit', { token: admin.token })).data
  assert.ok(log.filter(e => e.action === 'user.updated').length >= 2)
  const people = JSON.stringify((await call('GET', '/api/admin/users', { token: admin.token })).data)
  assert.ok(!/password|\$2|resetToken|\+91/.test(people))
})

test('query operators and odd types in a request do nothing', async () => {
  for (const body of [{ email: { $ne: null }, password: { $ne: null } }, { email: ['asha@example.com'], password: 'password1' }, { email: 'asha@example.com', password: ['password1'] }]) {
    assert.equal((await call('POST', '/api/auth/login', { body })).status, 400)
  }
  assert.equal((await call('POST', '/api/bookings', { token: asha.token, body: { listingId: { $ne: null }, guests: 1 } })).status, 400)
  assert.equal((await call('GET', '/api/listings?kind[$ne]=stay&q[]=x')).status, 200)
  const broken = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{oops' })
  assert.equal(broken.status, 400)
})

test('photos: only real JPEGs, without hidden data', async () => {
  const send = async (bytes, type = 'image/jpeg', token = asha.token) => {
    const res = await fetch(`${base}/api/users/photos`, { method: 'POST', headers: { 'Content-Type': type, Authorization: `Bearer ${token}` }, body: bytes })
    return { status: res.status, ...(await res.json()) }
  }
  const block = (marker, text) => { const body = Buffer.from(text); const head = Buffer.from([0xff, marker, 0, 0]); head.writeUInt16BE(body.length + 2, 2); return Buffer.concat([head, body]) }
  const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8]), block(0xe0, 'JFIF'), block(0xe1, 'Exif GPS 25.75,84.14'), block(0xfe, 'secret comment'), block(0xda, 'scan'), Buffer.from('pixels'), Buffer.from([0xff, 0xd9]), Buffer.from('<script>alert(1)</script>')])
  const good = await send(jpeg)
  assert.equal(good.status, 201)
  const stored = await fetch(base + good.data.url)
  const bytes = Buffer.from(await stored.arrayBuffer()).toString('latin1')
  assert.ok(bytes.includes('pixels') && !/GPS|secret|script/.test(bytes))
  assert.equal(stored.headers.get('content-type'), 'image/jpeg')
  assert.equal(stored.headers.get('x-content-type-options'), 'nosniff')
  assert.equal((await send(Buffer.from('<svg onload=alert(1)>'))).status, 400)
  assert.equal((await send(Buffer.from('<html>'), 'text/html')).status, 400)
  assert.equal((await send(Buffer.alloc(5.1 * 1024 * 1024, 0xff))).status, 413)
  fs.rmSync(path.join(import.meta.dirname, '..', good.data.url))
})

test('search filters', async () => {
  const kerala = await call('GET', '/api/listings?kind=stay&q=munnar%20kerala')
  assert.ok(kerala.count > 0 && kerala.data.every(l => l.city === 'Munnar' && l.kind === 'stay'))
  const women = await call('GET', '/api/listings?womenFriendly=true&stepFree=true&maxPrice=3000')
  assert.ok(women.count > 0 && women.data.every(l => l.womenFriendly && l.stepFree && l.price <= 3000))
  const sorted = (await call('GET', '/api/listings?kind=stay&sort=priceLow')).data.map(l => l.price)
  assert.deepEqual(sorted, [...sorted].sort((a, b) => a - b))
})

test('stays cannot be double booked, and the server sets the price', async () => {
  const book = (token, from, to) => call('POST', '/api/bookings', { token, body: { listingId: stay.id, startDate: from, endDate: to, guests: 1, total: 1, unitPrice: 1 } })
  const results = await Promise.all([book(asha.token, day(10), day(13)), book(ravi.token, day(12), day(14))])
  assert.deepEqual(results.map(r => r.status).sort(), [201, 409])
  const won = results.find(r => r.status === 201).data
  assert.equal(won.total, stay.price * won.units)
  assert.equal((await book(ravi.token, day(14), day(15))).status, 201) // both requests have checked out by then
  const found = await call('GET', `/api/listings?kind=stay&checkIn=${won.startDate}&checkOut=${won.endDate}`)
  assert.ok(!found.data.some(l => l.id === stay.id))
})

test('booking rules', async () => {
  const book = (body) => call('POST', '/api/bookings', { token: asha.token, body: { listingId: stay.id, guests: 1, ...body } })
  assert.equal((await book({ startDate: day(-1), endDate: day(2) })).status, 400)
  assert.equal((await book({ startDate: day(30), endDate: day(30) })).status, 400)
  assert.equal((await book({ startDate: '2026-02-31', endDate: day(30) })).status, 400)
  assert.equal((await book({ startDate: day(30), endDate: day(31), guests: stay.capacity + 1 })).status, 400)
  assert.equal((await call('POST', '/api/bookings', { body: {} })).status, 401)
  const oneDay = await book({ listingId: guide.id, startDate: day(20), endDate: day(20) })
  assert.equal(oneDay.data.units, 1)
  assert.equal((await book({ listingId: guide.id, startDate: day(20), endDate: day(21) })).status, 409)
})

test('experiences fill up by places', async () => {
  const book = (guests) => call('POST', '/api/bookings', { token: asha.token, body: { listingId: walk.id, startDate: day(5), guests } })
  assert.equal((await book(walk.capacity - 1)).status, 201)
  assert.equal((await book(2)).status, 409)
  assert.equal((await book(1)).status, 201)
})

test('cancelling frees the dates and only the guest or host can do it', async () => {
  const body = { listingId: stay.id, startDate: day(40), endDate: day(42), guests: 1 }
  const { data } = await call('POST', '/api/bookings', { token: asha.token, body })
  assert.equal((await call('PATCH', `/api/bookings/${data.id}/cancel`, { token: ravi.token })).status, 404)
  assert.equal((await call('PATCH', `/api/bookings/${data.id}/cancel`, { token: asha.token })).status, 200)
  assert.equal((await call('POST', '/api/bookings', { token: ravi.token, body })).status, 201)
})

test('hosting, verification and reviews', async () => {
  const body = { kind: 'experience', title: 'Litti chokha by the river', description: 'An evening of cooking over coals by the river in Ballia.', city: 'Ballia', state: 'Uttar Pradesh', category: 'Food', price: 500, capacity: 4, verificationStatus: 'verified' }
  const created = await call('POST', '/api/listings', { token: ravi.token, body })
  assert.equal(created.status, 201, created.message)
  assert.equal(created.data.verificationStatus, 'pending') // hosts cannot verify themselves
  const url = `/api/listings/${created.data.id}`
  assert.equal((await call('POST', '/api/listings', { token: ravi.token, body: { ...body, category: 'Houseboat' } })).status, 400)
  assert.equal((await call('POST', '/api/listings', { token: ravi.token, body: { ...body, images: ['https://evil.example/x.png'] } })).status, 400)
  assert.equal((await call('PUT', url, { token: asha.token, body })).status, 403)
  assert.equal((await call('POST', '/api/listings', { token: ravi.token, body: { ...body, scene: 'constructor' } })).status, 400)
  const check = (token, status) => call('PATCH', `/api/admin/listings/${created.data.id}`, { token, body: { status } })
  await db.users.update(ravi.user.id, { role: 'moderator' })
  assert.equal((await check(ravi.token, 'verified')).status, 403) // not even as a moderator
  await db.users.update(ravi.user.id, { role: 'user' })
  assert.equal((await check(mod.token, 'rejected')).status, 200)
  assert.equal((await call('GET', url)).status, 404) // turned down, so hidden
  assert.equal((await call('GET', url, { token: ravi.token })).data.own, true)
  assert.equal((await check(mod.token, 'verified')).data.verificationStatus, 'verified')

  const review = { token: asha.token, body: { rating: 4, comment: 'Smoky, generous and on time.' } }
  assert.equal((await call('POST', `${url}/reviews`, review)).status, 403)
  assert.equal((await call('POST', '/api/bookings', { token: ravi.token, body: { listingId: created.data.id, startDate: day(0), guests: 1 } })).status, 400)
  assert.equal((await call('POST', '/api/bookings', { token: asha.token, body: { listingId: created.data.id, startDate: day(0), guests: 1 } })).status, 201)
  assert.equal((await call('POST', `${url}/reviews`, review)).status, 201)
  assert.equal((await call('POST', `${url}/reviews`, review)).status, 409)
  const shown = (await call('GET', url)).data
  assert.equal(shown.rating, 4)
  assert.equal(shown.reviews[0].userId, undefined)
  assert.equal(shown.ownerId, undefined)
  assert.equal((await call('DELETE', url, { token: ravi.token })).status, 409)
  assert.equal((await call('GET', '/api/bookings/hosting', { token: ravi.token })).data[0].guestName, 'Asha Test')
})

test('trip planner', async () => {
  const create = (body) => call('POST', '/api/trips', { token: asha.token, body: { destination: 'jaipur, rajasthan', startDate: day(3), endDate: day(5), travelers: 2, interests: ['food'], ...body } })
  const { data } = await create()
  assert.equal(data.destination, 'Jaipur')
  assert.equal(data.days.length, 3)
  const names = data.days.flatMap(d => d.items.map(i => i.text))
  assert.equal(new Set(names).size, names.length)
  assert.ok(data.days[0].items.some(i => i.text.includes('thali')))
  const leh = (await create({ destination: 'Leh', interests: ['adventure'] })).data
  assert.equal(leh.days[0].items.length, 1)
  assert.match(leh.days[0].items[0].text, /Rest day/)
  assert.equal((await create({ destination: 'Ballia' })).data.days[0].items.length, 0)
  assert.equal((await call('GET', `/api/trips/${data.id}`, { token: ravi.token })).status, 404)
  const days = data.days.map(d => ({ items: [...d.items, { time: '08:00', text: 'Chai' }] }))
  assert.equal((await call('PUT', `/api/trips/${data.id}`, { token: asha.token, body: { days } })).data.days[0].items[0].text, 'Chai')
})

test('wishlist, contacts, SOS and deleting an account', async () => {
  const token = asha.token
  await call('PUT', `/api/users/wishlist/${stay.id}`, { token, body: { saved: true } })
  await call('PUT', `/api/users/wishlist/${stay.id}`, { token, body: { saved: true } })
  assert.equal((await call('GET', '/api/users/wishlist', { token })).data.length, 1)
  const contacts = (list) => call('PUT', '/api/users/emergency-contacts', { token, body: { contacts: list } })
  assert.equal((await contacts([{ name: 'Maa', phone: '12' }])).status, 400)
  assert.equal((await contacts([{ name: 'Maa', phone: '09876543210', relationship: 'Mother' }])).data.emergencyContacts.primary.phone, '+919876543210')
  assert.ok(!(await contacts([])).data.emergencyContacts?.primary?.name)
  assert.equal((await call('POST', '/api/sos', { body: { latitude: 25.7, longitude: 84.1 } })).status, 201)
  assert.equal((await call('POST', '/api/sos', { body: {} })).status, 201)
  assert.equal((await call('DELETE', '/api/users/account', { token, body: { password: 'wrong' } })).status, 403)
  assert.equal((await call('DELETE', '/api/users/account', { token, body: { password: 'password1' } })).status, 200)
  assert.equal((await call('GET', '/api/users/profile', { token })).status, 401)
  assert.equal((await db.bookings.find({ userId: asha.user.id })).length, 0)
})

test('too many requests are slowed down', async () => {
  const codes = []
  for (let i = 0; i < 22; i++) codes.push((await call('POST', '/api/sos', { body: {} })).status)
  assert.equal(codes.at(-1), 429)
})

test('saving copes with a locked file, as with OneDrive on Windows', async () => {
  const file = path.join(dir, 'locked.json')
  const real = fs.renameSync
  const lockedFor = (times) => { fs.renameSync = (...args) => { if (times-- > 0) throw Object.assign(new Error('locked'), { code: 'EPERM' }); real(...args) } }
  const saved = () => JSON.parse(fs.readFileSync(file, 'utf8')).listings.length
  useFile(file)
  try {
    lockedFor(2)
    await seedSamples()
    assert.equal(saved(), 26)
    lockedFor(Infinity)
    await db.listings.remove((await db.listings.find({ kind: 'companion' }))[0].id)
    assert.equal(saved(), 25)
  } finally { fs.renameSync = real }
  assert.equal(await seedSamples(), 1) // a first start that was interrupted is completed
  assert.equal(await seedSamples(), 0)
  useFile(path.join(dir, 'db.json'))
})

test('data survives a restart', async () => {
  const count = (await db.listings.find()).length
  useFile(path.join(dir, 'db.json'))
  assert.equal((await db.listings.find()).length, count)
})
