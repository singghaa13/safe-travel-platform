import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CardGrid, CardsLoading } from '../components/ListingCard'
import { Avatar, Empty, Field, FormError, Problem, Sheet } from '../components/ui'
import { useLoad, useSession } from '../lib/session'
import api from '../lib/api'
import { showPhone } from '../lib/format'

export const SavedPage = () => {
  const { user } = useSession()
  const { data, error, reload } = useLoad(() => api.get('/users/wishlist').then(r => r.data), [user?.wishlist?.length])
  return (
    <div className="page pt-9"><h1 className="mb-7 text-[36px]">Saved</h1>
      {error ? <Problem error={error} retry={reload} /> : !data ? <CardsLoading /> : data.length ? <CardGrid listings={data} /> : <Empty title="Nothing saved yet" to="/stays" action="Look around">Press the heart on anything you like to keep it here.</Empty>}</div>
  )
}

const useSave = () => {
  const { setUser, notify } = useSession()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const save = async (path, body) => {
    setError(''); setBusy(true)
    try { const { data, message } = await api.put(path, body); setUser(data); notify(message) } catch (problem) { setError(problem.message) } finally { setBusy(false) }
  }
  return { save, error, busy }
}

const emptyContact = { name: '', phone: '', relationship: '' }
export const AccountPage = () => {
  const { user, signOut, notify } = useSession()
  const navigate = useNavigate()
  const { hash } = useLocation()
  const [profile, setProfile] = useState({ firstName: user.firstName, lastName: user.lastName, phone: showPhone(user.phone) })
  const [contacts, setContacts] = useState(() => ['primary', 'secondary'].map(k => ({ ...emptyContact, ...user.emergencyContacts?.[k], phone: showPhone(user.emergencyContacts?.[k]?.phone) ?? '' })))
  const profileSave = useSave()
  const contactSave = useSave()
  const [deleting, setDeleting] = useState(false)
  const [password, setPassword] = useState('')
  const [deleteError, setDeleteError] = useState('')
  useEffect(() => { if (hash) document.querySelector(hash)?.scrollIntoView() }, [hash])

  const setContact = (i, key, value) => setContacts(old => old.map((c, n) => (n === i ? { ...c, [key]: value } : c)))
  const remove = async (e) => {
    e.preventDefault()
    try { const { message } = await api.delete('/users/account', { data: { password } }); await signOut(); notify(message); navigate('/') } catch (problem) { setDeleteError(problem.message) }
  }
  return (
    <div className="page max-w-[760px] pt-9">
      <div className="flex items-center gap-4"><Avatar name={`${user.firstName} ${user.lastName}`} className="h-16 w-16 text-2xl" /><div><h1 className="text-[32px]">{user.firstName} {user.lastName}</h1><p className="text-ink-soft">{user.email}</p></div></div>

      <section id="contacts" className="panel mt-8 scroll-mt-24"><h2 className="text-2xl">Emergency contacts</h2><p className="mt-1.5 text-ink-soft">The SOS button offers to message these people your location. Tell them you have added them.</p>
        <form className="mt-5 space-y-6" onSubmit={e => { e.preventDefault(); contactSave.save('/users/emergency-contacts', { contacts: contacts.filter(c => c.name.trim() || c.phone.trim()).map(({ name, phone, relationship }) => ({ name, phone, relationship })) }) }}>
          {contacts.map((contact, i) => <fieldset key={i} className="grid gap-4 sm:grid-cols-3"><legend className="mb-2 font-semibold">{i ? 'Second person (optional)' : 'First person'}</legend>
            <Field label="Name" maxLength="80" required={!!contact.phone} value={contact.name} onChange={e => setContact(i, 'name', e.target.value)} /><Field label="Mobile number" type="tel" required={!!contact.name} value={contact.phone} onChange={e => setContact(i, 'phone', e.target.value)} /><Field label="Relationship" maxLength="40" placeholder="Sister" value={contact.relationship ?? ''} onChange={e => setContact(i, 'relationship', e.target.value)} /></fieldset>)}
          <FormError>{contactSave.error}</FormError><button className="btn-main" disabled={contactSave.busy}>Save contacts</button>
        </form></section>

      <section className="panel mt-6"><h2 className="text-2xl">Your details</h2>
        <form className="mt-5 space-y-4" onSubmit={e => { e.preventDefault(); profileSave.save('/users/profile', profile) }}>
          <div className="grid gap-4 sm:grid-cols-3">{[['firstName', 'First name'], ['lastName', 'Last name'], ['phone', 'Mobile number']].map(([key, label]) => <Field key={key} label={label} type={key === 'phone' ? 'tel' : 'text'} required maxLength="50" value={profile[key]} onChange={e => setProfile({ ...profile, [key]: e.target.value })} />)}</div>
          <FormError>{profileSave.error}</FormError><button className="btn-main" disabled={profileSave.busy}>Save details</button>
        </form></section>

      <section className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t pt-6"><p className="text-ink-soft">Logged in as {user.email}</p><div className="flex gap-3"><button type="button" className="btn-line" onClick={async () => { await signOut(); notify('You are logged out'); navigate('/') }}>Log out</button><button type="button" className="btn text-sos hover:bg-sos-light" onClick={() => setDeleting(true)}>Delete account</button></div></section>
      <Sheet open={deleting} onClose={() => setDeleting(false)} title="Delete your account?"><p>Your bookings, plans, reviews and listings will be removed for good.</p><form onSubmit={remove} className="mt-5 space-y-4"><Field label="Your password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /><FormError>{deleteError}</FormError><div className="grid grid-cols-2 gap-3"><button type="button" className="btn-line" onClick={() => setDeleting(false)}>Keep it</button><button className="btn-sos">Delete account</button></div></form></Sheet>
    </div>
  )
}
