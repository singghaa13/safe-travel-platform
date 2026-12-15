import { Link } from 'react-router-dom'
import { HeartIcon, StarIcon } from '@heroicons/react/24/outline'
import { Avatar, Picture } from './ui'
import { useSession } from '../lib/session'
import { UNIT, listingPath, rupees } from '../lib/format'

export const Rating = ({ listing }) => listing.reviewCount
  ? <span className="flex shrink-0 items-center gap-1 tabular-nums"><StarIcon className="h-4 w-4 fill-genda-500 stroke-genda-500" /><span className="sr-only">Rated</span>{listing.rating.toFixed(1)}</span>
  : <span className="shrink-0 text-ink-soft">{listing.sample ? 'Sample' : 'New'}</span>

export const SaveButton = ({ listing, className = '' }) => {
  const { user, toggleSaved } = useSession()
  const saved = !!user?.wishlist?.includes(listing.id)
  return (
    <button type="button" onClick={() => toggleSaved(listing)} aria-pressed={saved} aria-label={`Save ${listing.title}`} className={`grid h-11 w-11 place-items-center ${className}`}>
      <HeartIcon className={`h-7 w-7 stroke-[1.8] transition-transform hover:scale-110 ${saved ? 'fill-rani stroke-white' : 'fill-black/35 stroke-white'}`} />
    </button>
  )
}

const ListingCard = ({ listing, search = '' }) => {
  const person = listing.kind === 'companion'
  return (
    <article className="group relative">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-mist">
        <div className="h-full transition-transform duration-500 group-hover:scale-[1.04]"><Picture listing={listing} /></div>
        {listing.womenFriendly && <span className="tag absolute left-3 top-3 bg-white">Women-friendly</span>}
        {person && <Avatar name={listing.hostName} className="absolute bottom-3 left-3 h-16 w-16 border-[3px] border-white text-xl" />}
      </div>
      <SaveButton listing={listing} className="absolute right-1.5 top-1.5 z-10" />
      <div className="mt-3 leading-snug">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="truncate text-[17px] tracking-normal">
            <Link to={`${listingPath(listing)}${search}`} className="after:absolute after:inset-0 after:rounded-2xl">{person ? listing.hostName : listing.title}</Link>
          </h3>
          <Rating listing={listing} />
        </div>
        <p className="truncate text-ink-soft">{person ? `${listing.category}, ${listing.city}` : `${listing.city}, ${listing.state}`}</p>
        {person && <p className="truncate text-ink-soft">Speaks {listing.languages.join(', ')}</p>}
        <p className="mt-1"><b className="font-semibold">{rupees(listing.price)}</b> <span className="text-ink-soft">per {UNIT[listing.kind]}</span></p>
      </div>
    </article>
  )
}

const GRID = 'grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
// slide: one row to swipe through on phones
export const CardGrid = ({ listings, search, slide }) => (
  <div className={slide ? `${GRID} no-bar max-sm:-mx-4 max-sm:flex max-sm:snap-x max-sm:scroll-px-4 max-sm:gap-4 max-sm:overflow-x-auto max-sm:px-4` : GRID}>
    {listings.map(listing => <div key={listing.id} className={`min-w-0 ${slide ? 'max-sm:w-[78%] max-sm:shrink-0 max-sm:snap-start' : ''}`}><ListingCard listing={listing} search={search} /></div>)}
  </div>
)

export const CardsLoading = () => (
  <div role="status" aria-label="Loading" className={GRID}>
    {Array.from({ length: 4 }, (_, i) => <div key={i} className="animate-pulse"><div className="aspect-[4/3] rounded-2xl bg-line/70" /><div className="mt-3 h-4 w-3/4 rounded bg-line/70" /><div className="mt-2 h-4 w-1/2 rounded bg-line/70" /></div>)}
  </div>
)

export default ListingCard
