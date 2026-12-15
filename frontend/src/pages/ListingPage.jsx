import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CheckBadgeIcon, CheckIcon, ClockIcon, ExclamationTriangleIcon, HeartIcon, ShareIcon, ShieldCheckIcon, StarIcon, UserGroupIcon } from '@heroicons/react/24/outline'
import Calendar from '../components/Calendar'
import Scene from '../components/Scene'
import { Rating } from '../components/ListingCard'
import { Avatar, FormError, Picture, Problem, Stepper } from '../components/ui'
import { useLoad, useSession } from '../lib/session'
import api from '../lib/api'
import { UNIT, dateRange, daysBetween, plural, rupees, shortDate } from '../lib/format'

const MODE = { stay: 'stay', companion: 'days', experience: 'single' }

const BookingCard = ({ listing, onBooked }) => {
  const { user, askToLogIn } = useSession()
  const [params, setParams] = useSearchParams()
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { kind } = listing
  const start = params.get('checkIn') ?? ''
  const end = kind === 'experience' ? start : params.get('checkOut') ?? ''
  const guests = Math.min(Math.max(Number(params.get('guests')) || 1, 1), listing.capacity)

  // Kept in the address, so logging in or reloading does not lose the choice
  const choose = (changes) => {
    setError('')
    setParams(old => {
      const next = new URLSearchParams(old)
      for (const [key, value] of Object.entries(changes)) value ? next.set(key, value) : next.delete(key)
      return next
    }, { replace: true, preventScrollReset: true })
  }
  const units = !start || !end ? 0 : kind === 'experience' ? guests : daysBetween(start, end) + (kind === 'companion' ? 1 : 0)
  const { own } = listing

  const book = async () => {
    if (!user) return askToLogIn()
    setBusy(true)
    try {
      await api.post('/bookings', { listingId: listing.id, startDate: start, endDate: end, guests, note })
      onBooked()
    } catch (problem) { setError(problem.message); setBusy(false) }
  }

  return (
    <section id="book" aria-label="Book" className="panel scroll-mt-24 shadow-float">
      <p className="text-ink-soft"><b className="text-2xl font-semibold text-ink">{rupees(listing.price)}</b> per {UNIT[kind]}</p>
      {own ? <p className="mt-4 rounded-xl bg-mist p-4">This is your listing. Guests see a booking form here.</p> : <>
        <p className="mb-3 mt-4 font-medium">{start && end ? dateRange(start, kind === 'experience' ? '' : end) : start ? 'Now choose the last day' : kind === 'experience' ? 'Choose a day' : 'Choose your dates'}</p>
        <Calendar mode={MODE[kind]} start={start} end={end} booked={listing.booked} onChange={(s, e) => choose({ checkIn: s, checkOut: kind === 'experience' ? '' : e })} />
        {kind === 'companion' && start && !end && <button type="button" className="link mt-2" onClick={() => choose({ checkOut: start })}>Just this one day</button>}
        <div className="my-4 border-y py-4"><Stepper label="People" value={guests} max={listing.capacity} onChange={value => choose({ guests: value })} /></div>
        <label className="block"><span className="mb-1.5 block font-medium">Note to the host <span className="font-normal text-ink-soft">(optional)</span></span>
          <textarea className="field" rows="2" maxLength="500" value={note} onChange={e => setNote(e.target.value)} placeholder="Arrival time, food, access needs" /></label>
        {units > 0 && (
          <dl className="mt-4 space-y-1.5">
            <div className="flex justify-between text-ink-soft"><dt>{rupees(listing.price)} × {plural(units, UNIT[kind], kind === 'experience' ? 'people' : undefined)}</dt><dd className="tabular-nums">{rupees(units * listing.price)}</dd></div>
            <div className="flex justify-between text-lg font-semibold"><dt>Total</dt><dd className="tabular-nums">{rupees(units * listing.price)}</dd></div>
          </dl>
        )}
        <div className="mt-4"><FormError>{error}</FormError></div>
        <button type="button" onClick={book} disabled={busy || (user && !units)} className="btn-main mt-4 w-full text-lg">{!user ? 'Log in to book' : busy ? 'Booking…' : 'Book'}</button>
        <p className="mt-3 text-center text-[15px] text-ink-soft">No payment is taken online. You pay the host directly.</p>
      </>}
    </section>
  )
}

const Gallery = ({ listing }) => {
  const count = listing.images?.length ?? 0
  if (count > 0) {
    return (
      <div className={`grid h-[300px] gap-2 overflow-hidden rounded-3xl sm:h-[430px] ${count > 1 ? 'sm:grid-cols-[2fr_1fr]' : ''}`}>
        <div className="min-h-0"><Picture listing={listing} label={`${listing.title}, photo 1`} /></div>
        {count > 1 && <div className="no-bar hidden min-h-0 gap-2 overflow-y-auto sm:grid sm:auto-rows-[calc(50%-4px)]">
          {listing.images.slice(1).map((url, i) => <Picture key={url} listing={listing} index={i + 1} label={`${listing.title}, photo ${i + 2}`} />)}
        </div>}
      </div>
    )
  }
  const side = { stay: ['room', 'food'], experience: ['street', 'craft'], companion: ['street', 'food'] }[listing.kind].map(s => s === listing.scene ? 'ghats' : s)
  return (
    <figure>
      <div className="grid h-[260px] gap-2 overflow-hidden rounded-3xl sm:h-[430px] sm:grid-cols-[2fr_1fr]">
        <div className="min-h-0"><Picture listing={listing} /></div>
        <div className="hidden min-h-0 grid-rows-2 gap-2 sm:grid">{side.map(s => <div key={s} className="min-h-0"><Scene name={s} tone={listing.tone} /></div>)}</div>
      </div>
      <figcaption className="mt-2 text-[15px] text-ink-soft">Illustrations. The host has not added photos yet.</figcaption>
    </figure>
  )
}

const ListingPage = ({ kind }) => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, notify, toggleSaved } = useSession()
  const { data: listing, error, reload } = useLoad(() => api.get(`/listings/${id}`).then(r => r.data), [id, user?.id])
  if (error) return <div className="page pt-16"><Problem error={error} retry={reload} /></div>
  if (!listing || listing.id !== id) return <div className="page pt-8"><div role="status" aria-label="Loading" className="h-[430px] animate-pulse rounded-3xl bg-line/70" /></div>

  const person = kind === 'companion'
  const saved = user?.wishlist?.includes(listing.id)
  const share = async () => {
    const url = window.location.origin + window.location.pathname
    try {
      if (navigator.share) await navigator.share({ title: listing.title, url })
      else { await navigator.clipboard.writeText(url); notify('Link copied') }
    } catch (problem) { if (problem.name !== 'AbortError') notify('Could not copy the link', 'error') }
  }
  const removeReview = async (review) => {
    try { notify((await api.delete(`/admin/reviews/${review.id}`)).message); reload() } catch (problem) { notify(problem.message, 'error') }
  }
  const facts = [
    [UserGroupIcon, `Up to ${plural(listing.capacity, 'person', 'people')}`],
    listing.bedrooms > 0 && [CheckIcon, plural(listing.bedrooms, 'bedroom')],
    listing.durationHours > 0 && [ClockIcon, plural(listing.durationHours, 'hour')],
    listing.womenFriendly && [CheckIcon, 'Women-friendly'],
    listing.stepFree && [CheckIcon, 'Step-free access']
  ].filter(Boolean)
  const heading = 'text-[23px]'

  return (
    <div className="page pt-7">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h1 className="text-[30px] sm:text-[36px]">{person ? listing.hostName : listing.title}</h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-soft"><Rating listing={listing} /><span>{listing.category}</span><span>{listing.city}, {listing.state}</span></p>
        </div>
        <div className="-ml-3 flex gap-1">
          <button type="button" onClick={share} className="btn px-3 hover:bg-mist"><ShareIcon className="h-5 w-5" />Share</button>
          <button type="button" onClick={() => toggleSaved(listing)} aria-pressed={!!saved} className="btn px-3 hover:bg-mist"><HeartIcon className={`h-5 w-5 ${saved ? 'fill-rani stroke-rani' : ''}`} />{saved ? 'Saved' : 'Save'}</button>
        </div>
      </div>
      <Gallery listing={listing} />

      <div className="mt-9 grid gap-12 lg:grid-cols-[minmax(0,1fr)_390px]">
        <div className="min-w-0 space-y-9 divide-y [&>section:not(:first-child)]:pt-9">
          <section>
            <div className="flex items-center gap-4">
              <Avatar name={listing.hostName} className="h-14 w-14 text-xl" />
              <div className="leading-snug"><h2 className="text-xl">{person ? listing.title : `Hosted by ${listing.hostName}`}</h2>{listing.languages?.length > 0 && <p className="text-ink-soft">Speaks {listing.languages.join(', ')}</p>}</div>
            </div>
            <ul className="mt-6 flex flex-wrap gap-2">{facts.map(([Icon, text]) => <li key={text} className="tag bg-mist px-3 py-2.5 text-[15.5px]"><Icon className="h-5 w-5 text-mor-600" />{text}</li>)}</ul>
            <p className="mt-6 max-w-[65ch] whitespace-pre-line text-lg">{listing.description}</p>
          </section>
          {listing.amenities?.length > 0 && <section><h2 className={heading}>What you get</h2><ul className="mt-4 grid gap-3 sm:grid-cols-2">{listing.amenities.map(a => <li key={a} className="flex items-center gap-3"><CheckIcon className="h-5 w-5 shrink-0 stroke-2 text-mor-600" />{a}</li>)}</ul></section>}
          <section>
            <h2 className={heading}>Safety</h2>
            <p className={`mt-4 flex gap-3 rounded-xl p-4 ${listing.sample ? 'bg-mist' : listing.verificationStatus === 'verified' ? 'bg-mor-50' : 'bg-genda-100'}`}>
              {listing.verificationStatus === 'verified' && !listing.sample ? <CheckBadgeIcon className="h-6 w-6 shrink-0 text-mor-600" /> : <ExclamationTriangleIcon className="h-6 w-6 shrink-0 text-genda-800" />}
              <span>{listing.sample ? <><b className="font-semibold">Sample listing.</b> The host and the details are invented, so you can try the app.</>
                : listing.verificationStatus === 'verified' ? <><b className="font-semibold">Checked by our team.</b> An admin has reviewed this listing.</>
                  : <><b className="font-semibold">Not checked yet.</b> Our team has not reviewed this listing. Ask the host for ID and share your plan with someone you trust.</>}</span>
            </p>
            {listing.safety?.length > 0 && <><p className="mt-5 font-medium">The host says they have:</p><ul className="mt-3 grid gap-3 sm:grid-cols-2">{listing.safety.map(s => <li key={s} className="flex items-center gap-3"><ShieldCheckIcon className="h-5 w-5 shrink-0 text-mor-600" />{s}</li>)}</ul></>}
          </section>
          <section>
            <h2 className={heading}>{listing.reviewCount ? `${listing.rating.toFixed(1)} from ${plural(listing.reviewCount, 'review')}` : 'No reviews yet'}</h2>
            {listing.reviewCount === 0 && <p className="mt-2 text-ink-soft">Only people who have booked can write one.</p>}
            <ul className="mt-5 grid gap-6 sm:grid-cols-2">{listing.reviews.map(review => (
              <li key={review.id}><div className="flex items-center gap-3"><Avatar name={review.userName} className="h-10 w-10 text-base" /><div className="leading-snug"><b className="font-semibold">{review.userName}</b><p className="flex items-center gap-1 text-[15px] text-ink-soft"><StarIcon className="h-4 w-4 fill-genda-500 stroke-genda-500" />{review.rating} out of 5, {shortDate(review.createdAt.slice(0, 10), true)}</p></div></div><p className="mt-2.5 break-words">{review.comment}</p>{user?.permissions.includes('review:moderate') && <button type="button" className="link mt-2" onClick={() => removeReview(review)}>Remove review</button>}</li>
            ))}</ul>
          </section>
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start"><BookingCard listing={listing} onBooked={() => { notify('Booking confirmed'); navigate('/trips') }} /></div>
      </div>
      {!listing.own && <div className="fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] z-20 flex items-center justify-between border-t bg-white px-4 py-3 lg:hidden">
        <p><b className="font-semibold">{rupees(listing.price)}</b> <span className="text-ink-soft">per {UNIT[kind]}</span></p>
        <a href="#book" className="btn-main">Choose dates</a>
      </div>}
    </div>
  )
}

export default ListingPage
