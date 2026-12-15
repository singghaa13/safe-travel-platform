import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MagnifyingGlassIcon, MapPinIcon } from '@heroicons/react/24/outline'
import Calendar from './Calendar'
import { Stepper } from './ui'
import { useLoad } from '../lib/session'
import api from '../lib/api'
import { KIND_PATH, dateRange, plural } from '../lib/format'

const KINDS = [['stay', 'Stays'], ['experience', 'Experiences'], ['companion', 'Companions']]

const SearchBar = ({ kind: startKind = 'stay', initial = {}, showKinds = false }) => {
  const navigate = useNavigate()
  const box = useRef()
  const [kind, setKind] = useState(startKind)
  const [open, setOpen] = useState(null)
  const [where, setWhere] = useState(initial.q ?? '')
  const [start, setStart] = useState(initial.checkIn ?? '')
  const [end, setEnd] = useState(initial.checkOut ?? '')
  const [guests, setGuests] = useState(Number(initial.guests) || 1)
  const { data: cities } = useLoad(() => api.get('/trips/destinations').then(r => r.data), [])

  useEffect(() => {
    if (!open) return
    const close = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !box.current.contains(e.target)) setOpen(null) }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close) }
  }, [open])

  const submit = (e) => {
    e.preventDefault()
    setOpen(null)
    // Keep the filters that are already on
    const params = new URLSearchParams(kind === startKind ? initial : {})
    const values = { q: where.trim(), checkIn: start, checkOut: kind === 'experience' ? '' : end, guests: guests > 1 ? guests : '' }
    for (const [key, value] of Object.entries(values)) value ? params.set(key, value) : params.delete(key)
    navigate(`${KIND_PATH[kind]}?${params}`)
  }

  const matches = (cities ?? []).filter(c => `${c.city} ${c.state}`.toLowerCase().includes(where.trim().toLowerCase())).slice(0, 6)
  const part = (name) => `relative min-w-0 rounded-2xl px-5 py-3 text-left transition-colors md:rounded-full ${open === name ? 'bg-mor-50' : 'hover:bg-mist'}`
  const label = 'block text-[14px] font-semibold leading-tight'
  const pop = 'z-30 mt-2 rounded-3xl border bg-white p-5 text-left shadow-float md:absolute md:top-full md:mt-3'

  return (
    <div ref={box} className="relative">
      {showKinds && (
        <div className="mb-3 flex justify-center gap-1" role="group" aria-label="What are you looking for?">
          {KINDS.map(([id, name]) => (
            <button key={id} type="button" aria-pressed={kind === id} onClick={() => { setKind(id); setStart(''); setEnd('') }}
              className={`min-h-[42px] rounded-full px-4 font-semibold ${kind === id ? 'bg-mor-50 text-mor-700' : 'text-ink-soft hover:text-ink'}`}>{name}</button>
          ))}
        </div>
      )}
      <form onSubmit={submit} role="search" className="relative rounded-3xl border bg-white p-2 shadow-pill md:grid md:grid-cols-[1.25fr_1.2fr_.85fr_auto] md:items-center md:rounded-full">
        <label className={`${part('where')} block cursor-text`}>
          <span className={label}>Where</span>
          <input value={where} onChange={e => { setWhere(e.target.value); setOpen('where') }} onFocus={() => setOpen('where')} placeholder="City or state" autoComplete="off"
            className="w-full bg-transparent leading-snug outline-none placeholder:text-ink-faint" />
        </label>
        <button type="button" aria-expanded={open === 'when'} onClick={() => setOpen(open === 'when' ? null : 'when')} className={`${part('when')} w-full`}>
          <span className={label}>{kind === 'experience' ? 'Day' : 'Dates'}</span>
          <span className={`block truncate leading-snug ${start ? '' : 'text-ink-faint'}`}>{start ? (end || kind === 'experience' ? dateRange(start, end) : `${dateRange(start)} – ?`) : 'Any time'}</span>
        </button>
        <button type="button" aria-expanded={open === 'who'} onClick={() => setOpen(open === 'who' ? null : 'who')} className={`${part('who')} w-full`}>
          <span className={label}>Who</span>
          <span className="block leading-snug">{plural(guests, 'person', 'people')}</span>
        </button>
        <button type="submit" className="btn-main mt-2 w-full md:mt-0 md:h-14 md:w-auto md:rounded-full md:px-6"><MagnifyingGlassIcon className="h-5 w-5 stroke-2" />Search</button>

        {open === 'where' && matches.length > 0 && (
          <ul className={`${pop} md:left-0 md:w-80`}>
            {matches.map(({ city, state }) => (
              <li key={city}><button type="button" onClick={() => { setWhere(city); setOpen('when') }} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-mist">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mor-50 text-mor-600"><MapPinIcon className="h-5 w-5" /></span>
                <span className="leading-tight"><b className="font-semibold">{city}</b><span className="block text-[15px] text-ink-soft">{state}</span></span>
              </button></li>
            ))}
          </ul>
        )}
        {open === 'when' && (
          <div className={`${pop} md:left-1/2 md:w-[370px] md:-translate-x-1/2`}>
            <Calendar mode={kind === 'stay' ? 'stay' : kind === 'experience' ? 'single' : 'days'} start={start} end={end}
              onChange={(s, e) => { setStart(s); setEnd(e); if (e) setOpen('who') }} />
            {start && <button type="button" className="link mt-3" onClick={() => { setStart(''); setEnd('') }}>Clear dates</button>}
          </div>
        )}
        {open === 'who' && <div className={`${pop} md:right-0 md:w-80`}><Stepper label="People" value={guests} onChange={setGuests} /></div>}
      </form>
    </div>
  )
}

export default SearchBar
