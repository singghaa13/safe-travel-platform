import { Link } from 'react-router-dom'
import { ArrowRightIcon, MapPinIcon, PhoneIcon, CheckBadgeIcon } from '@heroicons/react/24/outline'
import Scene from '../components/Scene'
import SearchBar from '../components/SearchBar'
import { CardGrid, CardsLoading } from '../components/ListingCard'
import { Problem } from '../components/ui'
import { useLoad, useSession } from '../lib/session'
import api from '../lib/api'

// Arched windows, each one looking out on a different place
const WINDOWS = [
  ['Jaipur', 'haveli', 'dusk'], ['Alappuzha', 'backwaters', 'dawn'], ['Manali', 'mountains', 'day', 'xMaxYMid'], ['Varanasi', 'ghats', 'dawn'], ['Jaisalmer', 'dunes', 'night'], ['Goa', 'beach', 'dusk', 'xMaxYMid']
]

const Row = ({ title, to, listings }) => (
  <section className="page mt-16">
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="text-[28px]">{title}</h2>
      <Link to={to} className="link flex shrink-0 items-center gap-1.5">See all<ArrowRightIcon className="h-4 w-4 stroke-2" /></Link>
    </div>
    <CardGrid listings={listings} slide />
  </section>
)

const HomePage = () => {
  const { setSosOpen } = useSession()
  const { data, error, loading, reload } = useLoad(() => api.get('/listings').then(r => r.data), [])
  const of = (kind, count) => (data ?? []).filter(l => l.kind === kind).slice(-count).reverse()

  return (
    <>
      <section className="page pt-10 text-center sm:pt-14">
        <h1 className="mx-auto max-w-3xl text-[38px] font-bold leading-[1.08] sm:text-[58px]">See India with someone looking out for you</h1>
        <p className="mx-auto mb-7 mt-4 max-w-xl text-balance text-lg text-ink-soft">Family-run stays, local hosts and companions who know the way home.</p>
        <div className="mx-auto max-w-4xl"><SearchBar showKinds /></div>
      </section>

      <section aria-label="Popular places" className="page mt-10">
        <ul className="no-bar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-6 sm:gap-4 sm:px-0">
          {WINDOWS.map(([city, scene, tone, align]) => (
            <li key={city} className="w-36 shrink-0 snap-start sm:w-auto">
              <Link to={`/stays?q=${city}`} className="group block rounded-t-full">
                <span className="block aspect-[3/4.6] overflow-hidden rounded-b-xl rounded-t-full border-[5px] border-mor-50 transition-colors group-hover:border-genda-400">
                  <span className="block h-full transition-transform duration-500 group-hover:scale-105"><Scene name={scene} tone={tone} align={align} /></span>
                </span>
                <span className="mt-2.5 block text-center font-semibold leading-none">{city}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {error && <div className="page mt-16"><Problem error={error} retry={reload} /></div>}
      {loading && !data && <div className="page mt-16"><CardsLoading /></div>}
      {data && <>
        <Row title="Stays with character" to="/stays" listings={of('stay', 8)} />
        <Row title="Learn something from a local" to="/experiences" listings={of('experience', 4)} />
      </>}

      <section className="mt-20 bg-mor-900 text-white">
        <div className="page grid items-center gap-10 py-14 md:grid-cols-[1fr_1.15fr]">
          <div>
            <h2 className="text-[32px]">Help is one tap away</h2>
            <p className="mt-3 max-w-md text-lg text-white/80">The red SOS button is on every page. Set it up before you leave home, not when you need it.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => setSosOpen(true)} className="btn bg-white text-mor-900 hover:bg-mor-50">Try the SOS button</button>
              <Link to="/safety" className="btn border border-white/50 hover:bg-white/10">Safety centre</Link>
            </div>
          </div>
          <ul className="divide-y divide-white/15">
            {[[PhoneIcon, 'Call 112', 'Opens your dialer with the national emergency number.'],
              [MapPinIcon, 'Send your location', 'Opens a ready WhatsApp or SMS message to your emergency contact, with a map link.'],
              [CheckBadgeIcon, 'See who has been checked', 'New listings say “Not checked yet” until our team has reviewed them.']].map(([Icon, title, text]) => (
              <li key={title} className="flex gap-4 border-white/15 py-5 first:pt-0 last:pb-0"><Icon className="h-7 w-7 shrink-0 text-genda-400" /><div><h3 className="text-lg">{title}</h3><p className="mt-0.5 text-white/80">{text}</p></div></li>
            ))}
          </ul>
        </div>
      </section>

      {data && <Row title="Travel with a companion" to="/companions" listings={of('companion', 4)} />}

      <section className="page mt-16">
        <div className="grid overflow-hidden rounded-3xl bg-genda-100 md:grid-cols-2">
          <div className="self-center p-8 sm:p-12">
            <h2 className="text-[30px]">Not sure where to begin?</h2>
            <p className="mt-3 text-lg">Tell us the city, the dates and what you enjoy. You get a day-by-day plan that you can change as you like.</p>
            <Link to="/planner" className="btn-main mt-6">Plan a trip</Link>
          </div>
          <div className="h-[220px] md:h-[320px]"><Scene name="tea" tone="day" /></div>
        </div>
      </section>
    </>
  )
}

export default HomePage
