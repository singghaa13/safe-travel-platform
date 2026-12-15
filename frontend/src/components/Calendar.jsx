import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'
import { addDays, fromDay, toDay, today } from '../lib/format'

// mode: 'stay' (nights, so the check-out day can be someone else's check-in),
//       'days' (every day counts) or 'single'
export const isTaken = (booked, mode, day) =>
  booked.some(b => day >= b.startDate && (mode === 'stay' ? day < b.endDate : day <= b.endDate))

const Calendar = ({ start, end, onChange, mode = 'stay', booked = [] }) => {
  const first = today()
  const last = addDays(first, 365)
  const [month, setMonth] = useState(() => { const d = fromDay(start || first); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const choosingEnd = mode !== 'single' && start && !end

  const rangeIsFree = (from, to) => {
    for (let day = from; mode === 'stay' ? day < to : day <= to; day = addDays(day, 1)) if (isTaken(booked, mode, day)) return false
    return true
  }
  const canPick = (day) => {
    if (day < first || day > last) return false
    if (choosingEnd && day > start) return rangeIsFree(start, day)
    return !isTaken(booked, mode, day)
  }
  const pick = (day) => {
    if (mode === 'single') return onChange(day, day)
    if (choosingEnd && (mode === 'stay' ? day > start : day >= start)) return onChange(start, day)
    onChange(day, '')
  }

  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const blanks = (month.getDay() + 6) % 7 // weeks start on Monday
  const step = (count) => setMonth(new Date(month.getFullYear(), month.getMonth() + count, 1))
  const nav = 'grid h-10 w-10 place-items-center rounded-full hover:bg-mist disabled:opacity-25'

  return (
    <div className="select-none">
      <div className="mb-2 flex items-center justify-between">
        <button type="button" aria-label="Previous month" className={nav} disabled={toDay(month) <= first} onClick={() => step(-1)}><ChevronLeftIcon className="h-5 w-5" /></button>
        <p className="font-semibold" aria-live="polite">{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
        <button type="button" aria-label="Next month" className={nav} disabled={toDay(new Date(month.getFullYear(), month.getMonth() + 1, 1)) > last} onClick={() => step(1)}><ChevronRightIcon className="h-5 w-5" /></button>
      </div>
      <div className="grid grid-cols-7 text-center">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} aria-hidden="true" className="pb-1 text-sm text-ink-faint">{d}</span>)}
        {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const day = toDay(new Date(month.getFullYear(), month.getMonth(), i + 1))
          const edge = day === start || day === end
          const inside = start && end && day > start && day < end
          return (
            <button key={day} type="button" disabled={!canPick(day)} onClick={() => pick(day)} aria-pressed={edge}
              aria-label={fromDay(day).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
              className={`my-px grid aspect-square max-h-11 w-full place-items-center text-[15.5px] tabular-nums ${edge ? 'rounded-full bg-mor-600 font-semibold text-white' : inside ? 'bg-mor-50' : 'rounded-full enabled:hover:ring-1 enabled:hover:ring-ink'} disabled:text-ink/30 disabled:line-through`}>
              {i + 1}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default Calendar
