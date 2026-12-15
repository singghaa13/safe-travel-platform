import { useSearchParams } from 'react-router-dom'
import SearchBar from '../components/SearchBar'
import { CardGrid, CardsLoading } from '../components/ListingCard'
import { Empty, Problem } from '../components/ui'
import { useLoad } from '../lib/session'
import api from '../lib/api'
import { CATEGORIES, UNIT, dateRange, plural, rupees } from '../lib/format'

const NAMES = { stay: ['stay', 'stays'], experience: ['experience', 'experiences'], companion: ['companion', 'companions'] }
const PRICES = { stay: [2500, 5000, 7500], experience: [800, 1500, 2500], companion: [2600, 3000, 3500] }

const BrowsePage = ({ kind }) => {
  const [params, setParams] = useSearchParams()
  const query = Object.fromEntries(params)
  const { data, error, loading, reload } = useLoad(() => api.get('/listings', { params: { ...query, kind } }).then(r => r.data), [kind, params.toString()])

  const set = (key, value) => setParams(old => {
    const next = new URLSearchParams(old)
    value ? next.set(key, value) : next.delete(key)
    return next
  }, { replace: true })
  const filters = ['category', 'maxPrice', 'womenFriendly', 'stepFree', 'verified', 'language'].filter(key => query[key])
  const clear = () => setParams(old => { const next = new URLSearchParams(old); filters.forEach(key => next.delete(key)); return next }, { replace: true })

  // Carried to the listing page, so dates do not have to be chosen twice
  const carry = new URLSearchParams(Object.entries(query).filter(([key]) => ['checkIn', 'checkOut', 'guests'].includes(key))).toString()
  const [one, many] = NAMES[kind]
  const select = 'chip select-arrow cursor-pointer bg-white'

  return (
    <div className="page pt-7">
      <h1 className="sr-only">{many[0].toUpperCase() + many.slice(1)} in India</h1>
      <div className="mx-auto max-w-4xl"><SearchBar key={`${kind}${query.q}${query.checkIn}${query.checkOut}${query.guests}`} kind={kind} initial={query} /></div>

      <div role="group" aria-label="Type" className="no-bar -mx-4 mt-7 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {['', ...CATEGORIES[kind]].map(category => (
          <button key={category} type="button" aria-pressed={(query.category ?? '') === category} onClick={() => set('category', category)} className={`chip ${(query.category ?? '') === category ? 'chip-on' : 'bg-white'}`}>{category || 'All'}</button>
        ))}
      </div>
      <div className="no-bar -mx-4 mt-3 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        <select aria-label="Price" className={select} value={query.maxPrice ?? ''} onChange={e => set('maxPrice', e.target.value)}>
          <option value="">Any price</option>
          {PRICES[kind].map(price => <option key={price} value={price}>Up to {rupees(price)} per {UNIT[kind]}</option>)}
        </select>
        {kind !== 'stay' && (
          <select aria-label="Language" className={select} value={query.language ?? ''} onChange={e => set('language', e.target.value)}>
            <option value="">Any language</option>
            {['Bengali', 'English', 'Hindi', 'Konkani', 'Ladakhi', 'Malayalam', 'Marathi', 'Nepali', 'Urdu'].map(l => <option key={l}>{l}</option>)}
          </select>
        )}
        {[['womenFriendly', 'Women-friendly'], ['stepFree', 'Step-free access'], ['verified', 'Checked listings']].map(([key, name]) => (
          <button key={key} type="button" aria-pressed={!!query[key]} onClick={() => set(key, query[key] ? '' : 'true')} className={`chip ${query[key] ? 'chip-on' : 'bg-white'}`}>{name}</button>
        ))}
        <select aria-label="Sort by" className={`${select} sm:ml-auto`} value={query.sort ?? ''} onChange={e => set('sort', e.target.value)}>
          <option value="">Newest first</option><option value="priceLow">Price: low to high</option><option value="priceHigh">Price: high to low</option><option value="rating">Best rated</option>
        </select>
      </div>

      <p role="status" className="mb-6 mt-7 text-ink-soft">
        {data && !loading ? <>{plural(data.length, one, many)}{query.q ? ` for “${query.q}”` : ' across India'}{query.checkIn ? `, free ${dateRange(query.checkIn, kind === 'experience' ? '' : query.checkOut)}` : ''}
          {filters.length > 0 && <button type="button" onClick={clear} className="link ml-3">Clear filters</button>}</> : 'Looking…'}
      </p>
      {error ? <Problem error={error} retry={reload} />
        : !data ? <CardsLoading />
          : data.length ? <div className={loading ? 'opacity-60' : ''}><CardGrid listings={data} search={carry && `?${carry}`} /></div>
            : <Empty title="Nothing matches yet" action="Show everything" onClick={() => setParams({})}>Try a nearby city, other dates, or fewer filters.</Empty>}
    </div>
  )
}

export default BrowsePage
