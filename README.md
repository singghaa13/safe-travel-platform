# Safe Travel

Homestays, local experiences and travel companions across India, with safety built in.

## Start it

You need Node.js 18 or newer. MongoDB is optional.

**Windows:** double-click `start-safe-travel.bat`.

**Any system:**

```bash
cd backend && npm install && npm run dev      # http://localhost:5000
cd frontend && npm install && npm run dev     # http://localhost:3000 (second terminal)
```

If MongoDB is running, data is stored there. If it is not, data is stored in `backend/data/db.json` and everything works the same way. The two are separate, so accounts made in one do not appear in the other.

## What it does

- **Search** stays, experiences and companions by place, dates, people, price, type, language, women-friendly and step-free access
- **Book** with a live calendar. Two people cannot book the same dates, and experiences fill up by places. No payment is taken: guests pay the host
- **Plan a trip:** a day-by-day plan for 15 Indian cities, which you can edit and print. It is rule-based and uses the places in `backend/src/data/destinations.js`
- **SOS** on every page: dials 112, and prepares a WhatsApp or SMS message with your location for your emergency contacts. You press call or send yourself
- **Host:** create listings with photos, see bookings, cancel them
- **Review** only after a booking has started, once for each listing
- **Team tools** for moderators and admins: check listings, remove reviews, manage people, see SOS records and the activity log

The 26 listings in a new install are samples with invented hosts (`backend/src/data/sampleListings.js`).

## Roles

The API is private by default. Apart from the public routes listed in `backend/src/security/guard.js`, every request needs a login **and** the permission its route names. Controllers then check that the booking, trip or listing belongs to the caller.

| | Visitor | Member | Moderator | Admin |
| --- | --- | --- | --- | --- |
| Search, read listings and reviews, press SOS | yes | yes | yes | yes |
| Own bookings, trips, listings, reviews and profile | | yes | yes | yes |
| Check listings (never their own), remove reviews | | | yes | yes |
| See people, change roles, suspend accounts | | | | yes |
| See SOS records and the activity log | | | | yes |

Roles and permissions are in `backend/src/security/permissions.js`.

**To become the first admin:** register in the app, put that email in `backend/.env` as `ADMIN_EMAIL=you@example.com`, and restart the backend. After that, admins change roles in Team tools, with their password.

## Security

- Access tokens last 15 minutes and live in memory only. Refresh tokens are in an httpOnly, SameSite=Strict cookie, change on every use, and are stored as hashes. A copied one ends the session
- Logging out, suspending an account or resetting a password ends access at once
- Limits on requests, logins, uploads and SOS. Five wrong passwords block that address for 15 minutes
- Photos must be real JPEGs. Hidden data, such as the GPS position, is removed
- Hosts see a guest's phone number only while the booking is active. Account ids of hosts are never sent out
- The built site has a Content-Security-Policy. The API listens on this computer only, unless you set `HOST`

Before you put it online: use HTTPS, set `NODE_ENV=production`, a private `JWT_SECRET`, `CORS_ORIGIN`, `HOST` and `TRUST_PROXY`, protect MongoDB with a password, run `npm audit` in both folders, and have somebody else review it. Limits and booking locks are kept in memory, so running several servers needs a shared store such as Redis.

## Not built yet

- Checking that an email address or phone number is real, and two-step login

- Online payments
- Sending email (password reset links are printed in the backend window)
- Live location tracking: SOS shares where you are at that moment
- Identity or police checks: "Checked" only means an admin reviewed the listing

## Code

```
backend/src/
  app.js, index.js   the API and its start-up
  routes/            addresses and input checks
  controllers/       what each request does
  models/            Mongoose schemas, used for both MongoDB and the file
  security/          roles, sessions, limits, the private-by-default guard
  store/             the data layer (MongoDB or file)
  data/              sample listings, destinations, the itinerary builder
backend/test/        API tests: cd backend && npm test
frontend/src/
  pages/, components/
  components/Scene.jsx   the illustrations, drawn in code
  lib/               API client, session, dates and money
```

React 18, Vite, Tailwind CSS, Express, Mongoose, JWT and bcrypt.

| Address | What it does |
| --- | --- |
| `/api/auth` | register, login, logout, refresh-token, forgot-password, reset-password |
| `/api/listings` | search, create, edit, delete, `/mine`, `/:id/reviews` |
| `/api/bookings` | book, list, `/hosting`, `/:id/cancel` |
| `/api/trips` | plans and `/destinations` |
| `/api/users` | profile, emergency contacts, wishlist, photos, delete account |
| `/api/admin` | listings, reviews, users, sos, audit (by role) |
| `/api/sos` | keeps a record that SOS was pressed |
