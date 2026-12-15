import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PhotoIcon, XMarkIcon } from '@heroicons/react/24/outline'
import Scene from '../components/Scene'
import { StatusTag } from './TripsPage'
import { Empty, Field, FormError, Picture, Problem, Sheet } from '../components/ui'
import { useLoad, useSession } from '../lib/session'
import api from '../lib/api'
import { CATEGORIES, UNIT, dateRange, listingPath, plural, rupees, showPhone } from '../lib/format'

const STATUS = { verified: ['Checked', 'bg-mor-50 text-mor-700'], pending: ['Not checked yet', 'bg-genda-100 text-genda-800'], rejected: ['Turned down', 'bg-sos-light text-sos-dark'] }

export const HostPage = () => {
  const { user, notify } = useSession()
  const listings = useLoad(() => user ? api.get('/listings/mine').then(r => r.data) : Promise.resolve([]), [user?.id])
  const bookings = useLoad(() => user ? api.get('/bookings/hosting').then(r => r.data) : Promise.resolve([]), [user?.id])
  const [ask, setAsk] = useState(null) // { text, action, run }
  const confirm = async () => {
    try { notify((await ask.run()).message) } catch (problem) { notify(problem.message, 'error') }
    setAsk(null); listings.reload(); bookings.reload()
  }
  if (!user || (listings.data && !listings.data.length)) {
    return (
      <div className="page grid items-center gap-10 pt-10 md:grid-cols-2">
        <div><h1 className="text-[40px] sm:text-[50px]">Your spare room, your recipes, your city</h1><p className="mt-4 max-w-md text-lg text-ink-soft">List a place to stay, teach something you know, or show people around. You set the price and guests pay you directly.</p>
          <Link to={user ? '/host/new' : '/login?next=/host/new'} className="btn-main mt-7 text-lg">Create a listing</Link></div>
        <div className="aspect-square overflow-hidden rounded-b-3xl rounded-t-[300px] md:aspect-[4/4.4]"><Scene name="room" tone="day" /></div>
      </div>
    )
  }
  return (
    <div className="page max-w-[980px] pt-9">
      <div className="flex flex-wrap items-center justify-between gap-4"><h1 className="text-[36px]">Hosting</h1><Link to="/host/new" className="btn-main">New listing</Link></div>
      {listings.error && <div className="mt-6"><Problem error={listings.error} retry={listings.reload} /></div>}
      <ul className="mt-6 space-y-4">{listings.data?.map(l => (
        <li key={l.id} className="grid overflow-hidden rounded-2xl border sm:grid-cols-[180px_1fr]">
          <div className="h-36 sm:h-full"><Picture listing={l} /></div>
          <div className="p-5"><span className={`tag ${STATUS[l.verificationStatus][1]}`}>{STATUS[l.verificationStatus][0]}</span><h2 className="mt-2 text-xl"><Link to={listingPath(l)} className="hover:underline">{l.title}</Link></h2><p className="text-ink-soft">{l.city}, {rupees(l.price)} per {UNIT[l.kind]}</p>
            <div className="mt-3 flex gap-5"><Link to={`/host/${l.id}/edit`} className="link">Edit</Link><button type="button" className="link" onClick={() => setAsk({ title: 'Delete this listing?', text: `“${l.title}” and its reviews will be removed for good.`, action: 'Delete listing', run: () => api.delete(`/listings/${l.id}`) })}>Delete</button></div></div>
        </li>
      ))}</ul>
      <h2 className="mt-12 text-[24px]">Bookings from guests</h2>
      {bookings.data?.length === 0 && <p className="mt-3 text-ink-soft">No bookings yet. They appear here with the guest’s phone number.</p>}
      <ul className="mt-4 space-y-3">{bookings.data?.map(b => (
        <li key={b.id} className="panel flex flex-wrap items-start justify-between gap-4"><div><StatusTag booking={b} /><h3 className="mt-2 text-lg">{b.guestName}</h3><p className="text-ink-soft">{b.title}, {dateRange(b.startDate, b.endDate)}</p><p className="text-ink-soft">{plural(b.guests, 'person', 'people')}, {rupees(b.total)}</p>{b.note && <p className="mt-2 break-words">“{b.note}”</p>}</div>
          {b.guestPhone && <div className="flex flex-wrap gap-3"><a className="btn-line" href={`tel:${b.guestPhone}`}>Call {showPhone(b.guestPhone)}</a>{b.canCancel && <button type="button" className="btn-line" onClick={() => setAsk({ title: 'Cancel this booking?', text: `Please call ${b.guestName} as well. The app does not message guests yet.`, action: 'Cancel booking', run: () => api.patch(`/bookings/${b.id}/cancel`) })}>Cancel</button>}</div>}</li>
      ))}</ul>
      <Sheet open={!!ask} onClose={() => setAsk(null)} title={ask?.title ?? ''}>{ask && <><p>{ask.text}</p><div className="mt-6 grid grid-cols-2 gap-3"><button type="button" className="btn-line" onClick={() => setAsk(null)}>Go back</button><button type="button" className="btn-sos" onClick={confirm}>{ask.action}</button></div></>}</Sheet>
    </div>
  )
}

const KINDS = [['stay', 'A place to stay'], ['experience', 'An experience'], ['companion', 'My time as a companion']]
const SCENES = [['haveli', 'Heritage house'], ['backwaters', 'Backwaters'], ['mountains', 'Mountains'], ['beach', 'Beach'], ['tea', 'Tea hills'], ['dunes', 'Desert'], ['lake', 'Lake'], ['ghats', 'Ghats'], ['forest', 'Forest'], ['city', 'City'], ['ruins', 'Ruins'], ['river', 'River'], ['street', 'Old street'], ['food', 'Food'], ['craft', 'Craft']]
const split = (text) => text.split(',').map(s => s.trim()).filter(Boolean)
const BLANK = { kind: 'stay', title: '', description: '', city: '', state: '', category: 'Homestay', price: '', capacity: 2, bedrooms: 1, durationHours: 3, languages: 'Hindi, English', amenities: '', safety: '', womenFriendly: false, stepFree: false, scene: 'haveli', images: [] }

// Redraws the photo: the right way up, 2000 px at most, and without the hidden
// details (such as GPS position) that phones add
const toJpeg = async (file) => {
  let picture
  try { picture = await createImageBitmap(file) } catch { throw new Error(`${file.name} could not be opened. Try a JPG or PNG.`) }
  const scale = Math.min(1, 2000 / Math.max(picture.width, picture.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(picture.width * scale)
  canvas.height = Math.round(picture.height * scale)
  const pen = canvas.getContext('2d')
  pen.fillStyle = '#fff'
  pen.fillRect(0, 0, canvas.width, canvas.height)
  pen.drawImage(picture, 0, 0, canvas.width, canvas.height)
  picture.close()
  return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85))
}

const ListingForm = ({ initial, id }) => {
  const navigate = useNavigate()
  const { notify } = useSession()
  const [form, setForm] = useState(initial)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const set = (changes) => setForm(old => ({ ...old, ...changes }))
  const bind = (name) => ({ value: form[name], onChange: e => set({ [name]: e.target.value }) })

  const addPhotos = async (e) => {
    const files = [...e.target.files].slice(0, 8 - form.images.length)
    e.target.value = ''
    setError('')
    setBusy('photos')
    try {
      for (const file of files) {
        const { data } = await api.post('/users/photos', await toJpeg(file), { headers: { 'Content-Type': 'image/jpeg' } })
        setForm(old => ({ ...old, images: [...old.images, data.url] }))
      }
    } catch (problem) { setError(problem.message) } finally { setBusy('') }
  }
  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy('save')
    const body = { ...form, languages: split(form.languages), amenities: split(form.amenities), safety: split(form.safety), bedrooms: form.kind === 'stay' ? Number(form.bedrooms) : undefined, durationHours: form.kind === 'experience' ? Number(form.durationHours) : undefined }
    try {
      const { message } = id ? await api.put(`/listings/${id}`, body) : await api.post('/listings', body)
      notify(message)
      navigate('/host')
    } catch (problem) { setError(problem.message); setBusy('') }
  }
  return (
    <form onSubmit={submit} className="mt-7 space-y-6">
      {!id && <fieldset><legend className="mb-2.5 font-medium">What are you offering?</legend><div className="flex flex-wrap gap-2">{KINDS.map(([kind, name]) => <button key={kind} type="button" aria-pressed={form.kind === kind} onClick={() => set({ kind, category: CATEGORIES[kind][0] })} className={`chip ${form.kind === kind ? 'chip-on' : ''}`}>{name}</button>)}</div></fieldset>}
      <Field label="Title" required minLength="5" maxLength="100" placeholder={form.kind === 'stay' ? 'Courtyard room near the old market' : form.kind === 'experience' ? 'Make litti chokha over coals' : 'Temple town walks with a local teacher'} {...bind('title')} />
      <Field as="textarea" label="Description" rows="5" required minLength="30" maxLength="2000" hint="What is it like, who is it good for, and what should people bring?" {...bind('description')} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="City or village" required {...bind('city')} /><Field label="State" required {...bind('state')} />
        <Field as="select" label="Type" {...bind('category')}>{CATEGORIES[form.kind].map(c => <option key={c}>{c}</option>)}</Field>
        <Field label={`Price in ₹ per ${UNIT[form.kind]}`} type="number" inputMode="numeric" min="1" max="1000000" step="1" required {...bind('price')} />
        <Field label="Most people at once" type="number" min="1" max="50" required {...bind('capacity')} />
        {form.kind === 'stay' && <Field label="Bedrooms" type="number" min="0" max="50" required {...bind('bedrooms')} />}
        {form.kind === 'experience' && <Field label="How many hours?" type="number" min="1" max="24" required {...bind('durationHours')} />}
        <Field label="Languages you speak" hint="Separate with commas." {...bind('languages')} />
      </div>
      {form.kind === 'stay' && <Field label="What guests get" placeholder="Wi-Fi, Breakfast, Hot water" hint="Separate with commas." {...bind('amenities')} />}
      <Field label="Safety" placeholder="First-aid kit, Fire extinguisher" hint="Only list what you really have. Separate with commas." {...bind('safety')} />
      <div className="space-y-1">{[['womenFriendly', 'Suitable for women travelling alone'], ['stepFree', 'Step-free: no stairs from the street']].map(([key, name]) => <label key={key} className="flex min-h-[44px] items-center gap-3"><input type="checkbox" className="h-5 w-5 accent-mor-600" checked={form[key]} onChange={e => set({ [key]: e.target.checked })} />{name}</label>)}</div>
      <fieldset><legend className="font-medium">Photos</legend><p className="mb-3 text-[15.5px] text-ink-soft">8 at most. We shrink them and remove the hidden location before saving.</p>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">{form.images.map((url, i) => <div key={url} className="relative aspect-square overflow-hidden rounded-xl"><img src={url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" /><button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => set({ images: form.images.filter(u => u !== url) })} className="absolute right-1 top-1 grid h-10 w-10 place-items-center rounded-full bg-white shadow-pill"><XMarkIcon className="h-5 w-5" /></button></div>)}
          {form.images.length < 8 && <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-ink/30 text-center hover:border-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-mor-600"><span><PhotoIcon className="mx-auto h-8 w-8 text-mor-600" />{busy === 'photos' ? 'Uploading…' : 'Add photos'}</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={addPhotos} disabled={!!busy} /></label>}</div></fieldset>
      {form.images.length === 0 && <fieldset><legend className="mb-3 font-medium">No photos yet? Pick an illustration</legend><div className="grid grid-cols-3 gap-3 sm:grid-cols-5">{SCENES.map(([name, label]) => <button key={name} type="button" aria-pressed={form.scene === name} onClick={() => set({ scene: name })} className="text-[15px] leading-tight"><span className={`mb-1 block aspect-[4/3] overflow-hidden rounded-xl ${form.scene === name ? 'ring-[3px] ring-mor-600 ring-offset-2' : ''}`}><Scene name={name} /></span>{label}</button>)}</div></fieldset>}
      <FormError>{error}</FormError>
      {id && <p className="rounded-xl bg-mist p-4">After you save, the listing shows “Not checked yet” until an admin has looked at it again.</p>}
      <button className="btn-main w-full text-lg sm:w-auto sm:px-10" disabled={!!busy}>{busy === 'save' ? 'Saving…' : id ? 'Save changes' : 'Publish listing'}</button>
    </form>
  )
}

export const ListingFormPage = () => {
  const { id } = useParams()
  const { data, error } = useLoad(() => id ? api.get(`/listings/${id}`).then(r => r.data) : Promise.resolve(null), [id])
  return (
    <div className="page max-w-[760px] pt-9"><h1 className="text-[36px]">{id ? 'Edit listing' : 'Create a listing'}</h1>
      {error && <div className="mt-6"><Problem error={error} /></div>}
      {!id ? <ListingForm key="new" initial={BLANK} /> : data && <ListingForm key={id} id={id} initial={{ ...BLANK, ...Object.fromEntries(Object.keys(BLANK).filter(k => data[k] != null).map(k => [k, ['languages', 'amenities', 'safety'].includes(k) ? data[k].join(', ') : data[k]])) }} />}
    </div>
  )
}
