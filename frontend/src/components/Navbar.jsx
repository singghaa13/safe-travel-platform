import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Bars3Icon, HeartIcon, MagnifyingGlassIcon, MapIcon, PhoneIcon, TicketIcon, UserCircleIcon } from '@heroicons/react/24/outline'
import { Avatar } from './ui'
import { useSession } from '../lib/session'

export const Logo = () => (
  <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Safe Travel home">
    <img src="/icon.svg" alt="" className="h-9 w-9" />
    <span className="text-[22px] font-bold leading-none tracking-tight text-mor-700">Safe Travel</span>
  </Link>
)

const UserMenu = () => {
  const { user, signOut, notify } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const box = useRef()
  useEffect(() => setOpen(false), [location])
  useEffect(() => {
    if (!open) return
    const close = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !box.current.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close) }
  }, [open])
  const links = user
    ? [['/trips', 'Trips and bookings'], ['/saved', 'Saved'], ['/planner', 'Trip planner'], ['/host', 'Hosting'], ['/account', 'Account and safety'], ...(user.permissions.includes('listing:moderate') ? [['/admin', 'Team tools']] : [])]
    : [['/login', 'Log in'], ['/register', 'Create an account'], ['/planner', 'Trip planner'], ['/host', 'Become a host']]
  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu" className="flex h-12 items-center gap-2 rounded-full border pl-3.5 pr-1.5 hover:shadow-pill">
        <Bars3Icon className="h-5 w-5" />
        {user ? <Avatar name={`${user.firstName} ${user.lastName}`} className="h-9 w-9 text-sm" /> : <UserCircleIcon className="h-9 w-9 text-ink-soft" />}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-64 rounded-2xl border bg-white py-2 shadow-float">
          {user && <p className="border-b px-4 pb-3 pt-1.5 font-semibold">Hello, {user.firstName}</p>}
          {links.map(([to, name]) => <Link key={to} to={to} className="block px-4 py-2.5 hover:bg-mist">{name}</Link>)}
          <Link to="/safety" className="block border-t px-4 py-2.5 hover:bg-mist">Safety centre</Link>
          {user && <button type="button" className="block w-full px-4 py-2.5 text-left hover:bg-mist" onClick={async () => { await signOut(); notify('You are logged out'); navigate('/') }}>Log out</button>}
        </div>
      )}
    </div>
  )
}

const Navbar = () => {
  const { setSosOpen } = useSession()
  return (
    <header className="sticky top-0 z-40 border-b bg-white">
      <a href="#main" className="btn-main absolute left-4 top-3 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
      <div className="page flex h-[72px] items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="hidden gap-1 lg:flex">
          {[['/stays', 'Stays'], ['/experiences', 'Experiences'], ['/companions', 'Companions'], ['/planner', 'Trip planner']].map(([to, name]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `rounded-full px-4 py-2.5 font-medium leading-none ${isActive ? 'bg-mor-50 text-mor-700' : 'hover:bg-mist'}`}>{name}</NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link to="/host" className="hidden whitespace-nowrap rounded-full px-3 py-2.5 font-medium leading-none hover:bg-mist xl:block">List your place</Link>
          <button type="button" onClick={() => setSosOpen(true)} className="btn-sos rounded-full px-4"><PhoneIcon className="h-5 w-5 stroke-2" />SOS</button>
          <UserMenu />
        </div>
      </div>
    </header>
  )
}

export const MobileTabs = () => (
  <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
    {[['/', 'Explore', MagnifyingGlassIcon], ['/saved', 'Saved', HeartIcon], ['/trips', 'Trips', TicketIcon], ['/planner', 'Plan', MapIcon], ['/account', 'Account', UserCircleIcon]].map(([to, name, Icon]) => (
      <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex min-h-[60px] flex-col items-center justify-center gap-1 text-[13px] font-medium leading-none ${isActive ? 'text-mor-600' : 'text-ink-soft'}`}><Icon className="h-6 w-6" />{name}</NavLink>
    ))}
  </nav>
)

export default Navbar
