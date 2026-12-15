import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PlusIcon, PrinterIcon, TrashIcon } from '@heroicons/react/24/outline'
import Calendar from '../components/Calendar'
import { CardGrid } from '../components/ListingCard'
import { Field, FormError, Problem, Sheet, Stepper } from '../components/ui'
import { useLoad, useSession } from '../lib/session'
import api, { storage } from '../lib/api'
import { dateRange, daysBetween, plural, rupees, shortDate } from '../lib/format'

const INTERESTS = [['heritage', 'Forts and history'], ['food', 'Food'], ['nature', 'Nature'], ['spiritual', 'Temples and calm'], ['adventure', 'Adventure'], ['shopping', 'Craft and markets']]
const TYPES = [['solo', 'On my own'], ['couple', 'As a couple'], ['family', 'With family'], ['friends', 'With friends'], ['seniors', 'With older parents']]
const DRAFT = 'planDraft'
const savedDraft = () => { try { return JSON.parse(storage.get(DRAFT)) } catch { return null } }

export const PlannerPage = () => {
  const navigate = useNavigate()
  const { user, askToLogIn, notify } = useSession()
  const [plan, setPlan] = useState(() => ({ destination: '', startDate: '', endDate: '', travelers: 1, budget: '', tripType: 'solo', interests: [], notes: '', ...savedDraft() }))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { data: cities } = useLoad(() => api.get('/trips/destinations').then(r => r.data), [])
  const set = (changes) => setPlan(old => ({ ...old, ...changes }))

  const submit = async (e) => {
    e.preventDefault()
    if (!plan.startDate || !plan.endDate) return setError('Choose the first and last day')
    if (!user) { storage.set(DRAFT, JSON.stringify(plan)); return askToLogIn() } // kept for after logging in
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post('/trips', { ...plan, budget: plan.budget ? Number(plan.budget) : undefined })
      storage.remove(DRAFT)
      notify('Your plan is ready')
      navigate(`/plans/${data.id}`)
    } catch (problem) { setError(problem.message); setBusy(false) }
  }

  return (
    <div className="page max-w-[980px] pt-9">
      <h1 className="text-[36px]">Plan a trip</h1>
      <p className="mt-2 text-lg text-ink-soft">You get a day-by-day plan to start from. Change anything you like afterwards.</p>
      <form onSubmit={submit} className="mt-8 grid gap-10 md:grid-cols-2">
        <div className="space-y-7">
          <div>
            <Field label="Where to?" required minLength="2" maxLength="80" list="cities" placeholder="Jaipur, Munnar, Leh…" value={plan.destination} onChange={e => set({ destination: e.target.value })} />
            <datalist id="cities">{cities?.map(c => <option key={c.city} value={c.city}>{c.state}</option>)}</datalist>
            <p className="mt-1.5 text-[15px] text-ink-soft">{cities && `We have ideas for ${cities.length} cities. Anywhere else, you get empty days to fill in.`}</p>
          </div>
          <Field as="select" label="How are you travelling?" value={plan.tripType} onChange={e => set({ tripType: e.target.value })}>{TYPES.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</Field>
          <Stepper label="People" value={Number(plan.travelers)} onChange={travelers => set({ travelers })} />
          <fieldset><legend className="mb-2.5 font-medium">What do you enjoy?</legend>
            <div className="flex flex-wrap gap-2">{INTERESTS.map(([id, name]) => {
              const on = plan.interests.includes(id)
              return <button key={id} type="button" aria-pressed={on} className={`chip ${on ? 'chip-on' : ''}`} onClick={() => set({ interests: on ? plan.interests.filter(i => i !== id) : [...plan.interests, id] })}>{name}</button>
            })}</div>
          </fieldset>
          <Field label="Budget for the whole trip, in ₹ (optional)" type="number" inputMode="numeric" min="0" step="1" placeholder="25000" value={plan.budget} onChange={e => set({ budget: e.target.value })} />
        </div>
        <div className="space-y-5">
          <div className="panel"><p className="mb-3 font-medium">{plan.startDate ? dateRange(plan.startDate, plan.endDate) : 'When?'}</p>
            <Calendar mode="days" start={plan.startDate} end={plan.endDate} onChange={(startDate, endDate) => { setError(''); set({ startDate, endDate }) }} /></div>
          <Field as="textarea" label="Notes (optional)" rows="3" maxLength="1000" placeholder="Train times, food allergies, places you must see" value={plan.notes} onChange={e => set({ notes: e.target.value })} />
          <FormError>{error}</FormError>
          <button className="btn-main w-full text-lg" disabled={busy}>{busy ? 'Planning…' : user ? 'Make my plan' : 'Log in to make my plan'}</button>
        </div>
      </form>
    </div>
  )
}

const AddItem = ({ onAdd, date }) => {
  const [open, setOpen] = useState(false)
  const [time, setTime] = useState('10:00')
  const [text, setText] = useState('')
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="link inline-flex min-h-[44px] items-center gap-1.5 print:hidden"><PlusIcon className="h-5 w-5" />Add something</button>
  return (
    <form className="flex flex-wrap items-center gap-2" onSubmit={e => { e.preventDefault(); onAdd({ time, text, tip: '' }); setText(''); setOpen(false) }}>
      <input type="time" required aria-label={`Time on ${shortDate(date)}`} className="field w-auto" value={time} onChange={e => setTime(e.target.value)} />
      <input autoFocus required maxLength="200" aria-label={`What on ${shortDate(date)}`} placeholder="Lunch with Priya" className="field min-w-[180px] flex-1" value={text} onChange={e => setText(e.target.value)} />
      <button className="btn-main">Add</button><button type="button" className="btn" onClick={() => setOpen(false)}>Cancel</button>
    </form>
  )
}

export const PlanPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { notify } = useSession()
  const [deleting, setDeleting] = useState(false)
  const [edited, setEdited] = useState(null)
  const { data, error, reload } = useLoad(() => api.get(`/trips/${id}`).then(r => r.data), [id])
  const trip = edited ?? data
  const nearby = useLoad(() => data ? api.get('/listings', { params: { q: data.destination, guests: data.travelers } }).then(r => r.data) : Promise.resolve([]), [data?.destination])
  if (error) return <div className="page pt-16"><Problem error={error} retry={reload} /></div>
  if (!trip) return <div className="page max-w-[980px] pt-9"><div role="status" aria-label="Loading" className="h-96 animate-pulse rounded-3xl bg-line/70" /></div>

  const saveDays = async (days) => {
    try { setEdited((await api.put(`/trips/${id}`, { days })).data) } catch (problem) { notify(problem.message, 'error') }
  }
  const change = (index, items) => saveDays(trip.days.map((day, i) => (i === index ? { ...day, items } : day)))
  const remove = async () => {
    try { await api.delete(`/trips/${id}`); notify('Plan deleted'); navigate('/trips') } catch (problem) { notify(problem.message, 'error'); setDeleting(false) }
  }
  const empty = trip.days.filter(d => !d.items.length).length

  return (
    <div className="page max-w-[980px] pt-9">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-[36px]">{plural(daysBetween(trip.startDate, trip.endDate) + 1, 'day')} in {trip.destination}</h1>
          <p className="mt-1.5 text-lg text-ink-soft">{dateRange(trip.startDate, trip.endDate)}, {plural(trip.travelers, 'person', 'people')}{trip.budget > 0 && `, budget ${rupees(trip.budget)}`}</p></div>
        <div className="flex gap-2 print:hidden"><button type="button" className="btn-line" onClick={() => window.print()}><PrinterIcon className="h-5 w-5" />Print</button><button type="button" className="btn-line" onClick={() => setDeleting(true)}><TrashIcon className="h-5 w-5" />Delete</button></div>
      </div>
      {trip.notes && <p className="mt-5 whitespace-pre-line rounded-xl bg-mist p-4">{trip.notes}</p>}
      {empty > 0 && <p className="mt-5 rounded-xl bg-genda-100 p-4">{empty === trip.days.length ? `We do not have ideas for ${trip.destination} yet, so these days are yours to fill in.` : `${plural(empty, 'day is', 'days are')} open: we ran out of ideas before repeating ourselves. Good days for resting or a trip out of town.`}</p>}
      <ol className="mt-8 space-y-5">{trip.days.map((day, index) => (
        <li key={day.date} className="panel break-inside-avoid">
          <h2 className="text-xl">Day {index + 1} <span className="font-normal text-ink-soft">{shortDate(day.date)}</span></h2>
          <ul className="my-2 divide-y">{day.items.map((item, i) => (
            <li key={`${item.time}${item.text}`} className="grid grid-cols-[58px_1fr_44px] items-start gap-2 py-3">
              <span className="tabular-nums text-ink-soft">{item.time}</span>
              <div><p className="break-words font-medium">{item.text}</p>{item.tip && <p className="text-[15.5px] text-ink-soft">{item.tip}</p>}</div>
              <button type="button" aria-label={`Remove ${item.text}`} onClick={() => change(index, day.items.filter((_, n) => n !== i))} className="-mt-2 grid h-11 w-11 place-items-center rounded-full text-ink-faint hover:bg-mist hover:text-sos print:hidden"><TrashIcon className="h-5 w-5" /></button>
            </li>
          ))}</ul>
          <AddItem date={day.date} onAdd={item => change(index, [...day.items, item])} />
        </li>
      ))}</ol>
      <p className="mt-5 text-[15.5px] text-ink-soft">Opening days and times change. Check each place before you go.</p>
      {nearby.data?.length > 0 && <section className="mt-12 print:hidden"><h2 className="mb-6 text-[26px]">Book in {trip.destination}</h2><CardGrid listings={nearby.data} search={`?checkIn=${trip.startDate}${trip.endDate > trip.startDate ? `&checkOut=${trip.endDate}` : ''}&guests=${trip.travelers}`} /></section>}
      <p className="mt-10 print:hidden"><Link to="/trips" className="link">Back to trips</Link></p>
      <Sheet open={deleting} onClose={() => setDeleting(false)} title="Delete this plan?"><p>Your day plan for {trip.destination} will be removed. Bookings are not affected.</p><div className="mt-6 grid grid-cols-2 gap-3"><button type="button" className="btn-line" onClick={() => setDeleting(false)}>Keep it</button><button type="button" className="btn-sos" onClick={remove}>Delete plan</button></div></Sheet>
    </div>
  )
}
