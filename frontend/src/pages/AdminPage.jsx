import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckBadgeIcon } from '@heroicons/react/24/outline'
import { Empty, Field, FormError, Problem, Sheet } from '../components/ui'
import { useLoad, useSession } from '../lib/session'
import api from '../lib/api'
import { UNIT, listingPath, rupees } from '../lib/format'

const when = (date) => new Date(date).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const useAdminList = (path, deps = []) => useLoad(() => api.get(`/admin/${path}`).then(r => r.data), deps)

const Loaded = ({ list, empty, children }) =>
  list.error ? <Problem error={list.error} retry={list.reload} /> : !list.data ? <p role="status" className="text-ink-soft">Loading…</p> : list.data.length ? children(list.data) : <Empty title={empty}>This page fills up by itself.</Empty>

const Listings = () => {
  const { notify } = useSession()
  const list = useAdminList('listings')
  const decide = async (listing, status) => {
    try { notify((await api.patch(`/admin/listings/${listing.id}`, { status })).message) } catch (problem) { notify(problem.message, 'error') }
    list.reload()
  }
  return (
    <><p className="mb-5 text-ink-soft">Call the host and see their ID before you mark a listing as checked.</p>
      <Loaded list={list} empty="Nothing to check">{listings => <ul className="space-y-4">{listings.map(l => (
        <li key={l.id} className="panel"><h2 className="text-xl"><Link to={listingPath(l)} className="hover:underline">{l.title}</Link></h2><p className="text-ink-soft">{l.hostName}, {l.city}, {rupees(l.price)} per {UNIT[l.kind]}</p><p className="mt-3 break-words">{l.description}</p>
          {l.own ? <p className="mt-4 rounded-xl bg-mist p-4">This one is yours, so somebody else has to check it.</p> : <div className="mt-4 flex flex-wrap gap-3"><button type="button" className="btn-main" onClick={() => decide(l, 'verified')}><CheckBadgeIcon className="h-5 w-5" />Mark as checked</button><button type="button" className="btn-line" onClick={() => decide(l, 'rejected')}>Turn down</button></div>}</li>
      ))}</ul>}</Loaded></>
  )
}

const ROLES = [['user', 'Member', 'Books, plans and hosts'], ['moderator', 'Moderator', 'Also checks listings and removes reviews'], ['admin', 'Admin', 'Also manages people and sees SOS records']]
const People = () => {
  const { user: me, notify } = useSession()
  const [q, setQ] = useState('')
  const list = useAdminList(`users?q=${encodeURIComponent(q)}`, [q])
  const [change, setChange] = useState(null) // { person, role } or { person, isActive }
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const close = () => { setChange(null); setPassword(''); setError('') }
  const save = async (e) => {
    e.preventDefault()
    const { person, ...changes } = change
    try { notify((await api.patch(`/admin/users/${person.id}`, { ...changes, password })).message); close(); list.reload() } catch (problem) { setError(problem.message) }
  }
  return (
    <><Field label="Find by name or email" type="search" className="mb-5 max-w-md" value={q} onChange={e => setQ(e.target.value)} />
      <Loaded list={list} empty="Nobody found">{people => <ul className="divide-y rounded-2xl border">{people.map(person => (
        <li key={person.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="min-w-0"><p className="font-semibold">{person.firstName} {person.lastName}{!person.isActive && <span className="tag ml-2 bg-sos-light text-sos-dark">Suspended</span>}</p><p className="break-all text-ink-soft">{person.email}</p></div>
          {person.id === me.id ? <p className="text-ink-soft">You</p> : <div className="flex items-center gap-3">
            <select aria-label={`Role of ${person.firstName} ${person.lastName}`} className="chip select-arrow cursor-pointer bg-white" value={person.role} onChange={e => setChange({ person, role: e.target.value })}>{ROLES.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>
            <button type="button" className="link" onClick={() => setChange({ person, isActive: !person.isActive })}>{person.isActive ? 'Suspend' : 'Restore'}</button></div>}
        </li>
      ))}</ul>}</Loaded>
      <Sheet open={!!change} onClose={close} title="Confirm this change">
        {change && <form onSubmit={save} className="space-y-4">
          <p>{change.role ? <>Make <b className="font-semibold">{change.person.firstName} {change.person.lastName}</b> a {ROLES.find(r => r[0] === change.role)[1].toLowerCase()}? {ROLES.find(r => r[0] === change.role)[2]}.</> : change.isActive ? <>Let <b className="font-semibold">{change.person.firstName}</b> log in again?</> : <>Suspend <b className="font-semibold">{change.person.firstName} {change.person.lastName}</b>? They cannot log in until you restore them.</>} They are logged out everywhere.</p>
          <Field label="Your password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
          <FormError>{error}</FormError>
          <div className="grid grid-cols-2 gap-3"><button type="button" className="btn-line" onClick={close}>Go back</button><button className="btn-main">Confirm</button></div>
        </form>}
      </Sheet></>
  )
}

const Sos = () => (
  <><p className="mb-5 text-ink-soft">Records only. Nobody is alerted when one arrives, and opening this page is logged.</p>
    <Loaded list={useAdminList('sos')} empty="No SOS records">{alerts => <ul className="divide-y rounded-2xl border">{alerts.map(a => <li key={a.id} className="flex flex-wrap justify-between gap-3 p-5"><span><b className="font-semibold">{a.name}</b><span className="block text-ink-soft">{when(a.createdAt)}</span></span>{a.latitude != null ? <a className="link" target="_blank" rel="noreferrer" href={`https://maps.google.com/?q=${a.latitude},${a.longitude}`}>Open map</a> : <span className="text-ink-soft">No location</span>}</li>)}</ul>}</Loaded></>
)
const Log = () => (
  <Loaded list={useAdminList('audit')} empty="Nothing recorded yet">{entries => <ul className="divide-y rounded-2xl border">{entries.map(e => <li key={e.id} className="p-5"><b className="font-semibold">{e.action}</b><span className="block break-words text-ink-soft">{e.details}</span><span className="block text-[15.5px] text-ink-soft">{e.actorEmail}, {when(e.createdAt)}</span></li>)}</ul>}</Loaded>
)

const TABS = [['listings', 'Check listings', 'listing:moderate', Listings], ['people', 'People', 'user:read', People], ['sos', 'SOS records', 'sos:read', Sos], ['log', 'Activity log', 'audit:read', Log]]

// This only decides what to show. The server checks every request again.
const AdminPage = () => {
  const { user } = useSession()
  const [params, setParams] = useSearchParams()
  const tabs = TABS.filter(([, , permission]) => user.permissions.includes(permission))
  if (!tabs.length) return <div className="page pt-16"><Empty title="For the team only" to="/" action="Go home">Your account does not have access to this page.</Empty></div>
  const [current, , , Content] = tabs.find(([id]) => id === params.get('tab')) ?? tabs[0]
  return (
    <div className="page max-w-[980px] pt-9"><h1 className="text-[36px]">Team tools</h1>
      <div role="group" aria-label="Section" className="no-bar -mx-4 my-6 flex gap-2 overflow-x-auto px-4">{tabs.map(([id, name]) => <button key={id} type="button" aria-pressed={id === current} onClick={() => setParams({ tab: id })} className={`chip ${id === current ? 'chip-on' : ''}`}>{name}</button>)}</div>
      <Content /></div>
  )
}

export default AdminPage
