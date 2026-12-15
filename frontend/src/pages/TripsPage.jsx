import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StarIcon } from '@heroicons/react/24/outline'
import Scene from '../components/Scene'
import { Empty, Field, FormError, Picture, Problem, Sheet } from '../components/ui'
import { useLoad, useSession } from '../lib/session'
import api from '../lib/api'
import { KIND_PATH, dateRange, plural, rupees, today } from '../lib/format'

export const StatusTag = ({ booking }) => {
  const [text, style] = booking.status === 'cancelled' ? ['Cancelled', 'bg-sos-light text-sos-dark']
    : booking.endDate < today() ? ['Finished', 'bg-mist text-ink-soft']
      : booking.startDate <= today() ? ['Happening now', 'bg-genda-100 text-genda-800'] : ['Confirmed', 'bg-mor-50 text-mor-700']
  return <span className={`tag ${style}`}>{text}</span>
}

const ReviewForm = ({ booking, onDone }) => {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    if (!rating) return setError('Choose 1 to 5 stars')
    try { await api.post(`/listings/${booking.listingId}/reviews`, { rating, comment }); onDone() } catch (problem) { setError(problem.message) }
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <fieldset><legend className="mb-1 font-medium">Your rating</legend>
        <div className="flex">{[1, 2, 3, 4, 5].map(n => (
          <label key={n} className="cursor-pointer p-1 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-mor-600"><input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" aria-label={plural(n, 'star')} /><StarIcon className={`h-9 w-9 ${n <= rating ? 'fill-genda-500 stroke-genda-500' : 'stroke-ink-faint'}`} /></label>
        ))}</div>
      </fieldset>
      <Field as="textarea" label="What should others know?" rows="4" required minLength="10" maxLength="1000" value={comment} onChange={e => setComment(e.target.value)} />
      <FormError>{error}</FormError>
      <button className="btn-main w-full">Post review</button>
    </form>
  )
}

const TripsPage = () => {
  const { notify, setSosOpen } = useSession()
  const bookings = useLoad(() => api.get('/bookings').then(r => r.data), [])
  const trips = useLoad(() => api.get('/trips').then(r => r.data), [])
  const [cancelling, setCancelling] = useState(null)
  const [reviewing, setReviewing] = useState(null)

  const cancel = async () => {
    try { notify((await api.patch(`/bookings/${cancelling.id}/cancel`)).message) } catch (problem) { notify(problem.message, 'error') }
    setCancelling(null)
    bookings.reload()
  }
  const all = bookings.data ?? []
  const groups = [
    ['Coming up', all.filter(b => b.status === 'confirmed' && b.endDate >= today()).sort((a, b) => a.startDate.localeCompare(b.startDate))],
    ['Past and cancelled', all.filter(b => b.status === 'cancelled' || b.endDate < today())]
  ]
  return (
    <div className="page max-w-[980px] pt-9">
      <h1 className="text-[36px]">Trips</h1>
      {bookings.error ? <div className="mt-6"><Problem error={bookings.error} retry={bookings.reload} /></div> : bookings.data && !all.length ? (
        <div className="mt-6"><Empty title="No bookings yet" to="/stays" action="Find a stay">When you book a stay, an experience or a companion, it appears here.</Empty></div>
      ) : groups.map(([title, list]) => list.length > 0 && (
        <section key={title} className="mt-8"><h2 className="text-[22px]">{title}</h2>
          <ul className="mt-4 space-y-4">{list.map(b => (
            <li key={b.id} className="grid overflow-hidden rounded-2xl border sm:grid-cols-[220px_1fr]">
              <div className={`h-36 sm:h-full ${b.status === 'cancelled' ? 'opacity-50 grayscale' : ''}`}>{b.listing ? <Picture listing={{ ...b.listing, title: b.title, city: b.city }} /> : <Scene name="city" />}</div>
              <div className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2"><StatusTag booking={b} /><span className="text-[15px] text-ink-soft">Ref {b.id.slice(-6).toUpperCase()}</span></div>
                <h3 className="mt-2.5 text-xl">{b.listing ? <Link className="hover:underline" to={`${KIND_PATH[b.kind]}/${b.listingId}`}>{b.title}</Link> : b.title}</h3>
                <p className="mt-1 text-ink-soft">{dateRange(b.startDate, b.endDate)}, {b.city}</p>
                <p className="text-ink-soft">{plural(b.guests, 'person', 'people')}{b.status === 'confirmed' && `, ${rupees(b.total)} to pay the host`}</p>
                {b.status === 'confirmed' && <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                  {b.startDate <= today() && b.endDate >= today() && <button type="button" onClick={() => setSosOpen(true)} className="link text-sos hover:text-sos-dark">Get help</button>}
                  {b.canReview && <button type="button" onClick={() => setReviewing(b)} className="link">Write a review</button>}
                  {b.canCancel && <button type="button" onClick={() => setCancelling(b)} className="link">Cancel booking</button>}
                </div>}
              </div>
            </li>
          ))}</ul>
        </section>
      ))}

      <section className="mt-12"><div className="flex items-end justify-between gap-4"><h2 className="text-[22px]">Your plans</h2><Link to="/planner" className="link">New plan</Link></div>
        {trips.error && <div className="mt-4"><Problem error={trips.error} retry={trips.reload} /></div>}
        {trips.data?.length === 0 && <p className="mt-3 text-ink-soft">No plans yet. The trip planner builds a day-by-day plan you can edit.</p>}
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">{trips.data?.map(trip => <li key={trip.id}><Link to={`/plans/${trip.id}`} className="block rounded-2xl border p-5 hover:border-ink"><b className="text-lg font-semibold">{trip.destination}</b><span className="block text-ink-soft">{dateRange(trip.startDate, trip.endDate)}</span></Link></li>)}</ul>
      </section>

      <Sheet open={!!cancelling} onClose={() => setCancelling(null)} title="Cancel this booking?">
        {cancelling && <><p>{cancelling.title}, {dateRange(cancelling.startDate, cancelling.endDate)}. The dates open up for others straight away.</p><div className="mt-6 grid grid-cols-2 gap-3"><button type="button" className="btn-line" onClick={() => setCancelling(null)}>Keep it</button><button type="button" className="btn-sos" onClick={cancel}>Cancel booking</button></div></>}
      </Sheet>
      <Sheet open={!!reviewing} onClose={() => setReviewing(null)} title={`Review ${reviewing?.title ?? ''}`}>
        {reviewing && <ReviewForm booking={reviewing} onDone={() => { setReviewing(null); notify('Thank you for the review'); bookings.reload() }} />}
      </Sheet>
    </div>
  )
}

export default TripsPage
