import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Scene from '../components/Scene'
import { HELPLINES } from '../components/SosSheet'
import { useSession } from '../lib/session'

export const SafetyPage = () => {
  const { setSosOpen } = useSession()
  const advice = [
    ['Before you go', ['Add an emergency contact in your account.', 'Share your booking and your route with someone at home.', 'Book the first night before you travel, and arrive by daylight if you can.', 'Save 112 on your phone.']],
    ['On the road', ['Match the cab’s number plate to the app before you get in, and share the ride.', 'Use prepaid taxi counters at stations and airports.', 'Keep one card and some cash apart from your wallet.', 'Drink sealed or filtered water.']],
    ['At your stay', ['Check the door lock and the way out when you arrive.', 'Meet hosts and guides in a public place first.', 'Never share an OTP, UPI PIN or card details with a host.', 'Leave if something feels wrong. You do not owe anyone a reason.']]
  ]
  return (
    <div className="page max-w-[980px] pt-9"><h1 className="text-[36px]">Safety centre</h1>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-sos-light p-6"><p className="max-w-lg text-lg"><b className="font-semibold">In danger now?</b> Call 112. The SOS button can also prepare a message with your location.</p><div className="flex gap-3"><a href="tel:112" className="btn-sos">Call 112</a><button type="button" onClick={() => setSosOpen(true)} className="btn-line">Open SOS</button></div></div>
      <h2 className="mt-12 text-[26px]">Helplines in India</h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">{HELPLINES.map(([number, name, note]) => <li key={number}><a href={`tel:${number}`} className="flex items-center gap-5 rounded-2xl border px-5 py-4 hover:border-ink"><b className="w-20 shrink-0 text-[26px] font-semibold leading-none text-mor-600">{number}</b><span className="leading-snug"><b className="font-semibold">{name}</b><span className="block text-[15.5px] text-ink-soft">{note}</span></span></a></li>)}</ul>
      <div className="mt-12 grid gap-10 md:grid-cols-3">{advice.map(([title, list]) => <section key={title}><h2 className="text-[22px]">{title}</h2><ul className="mt-4 space-y-3">{list.map(item => <li key={item} className="border-t pt-3">{item}</li>)}</ul></section>)}</div></div>
  )
}

export const HelpPage = () => {
  const { hash } = useLocation()
  useEffect(() => { if (hash) document.querySelector(hash)?.scrollIntoView() }, [hash])
  const questions = [
    ['How do I pay?', 'You pay the host directly. The app does not take or hold money.'],
    ['Can I cancel?', 'Yes, until the day before it starts. Open Trips and press Cancel booking.'],
    ['What does “Checked” mean?', 'An admin has reviewed the listing. “Not checked yet” means nobody has. Neither is a police or background check.'],
    ['What is a sample listing?', 'An example with an invented host, so that you can try searching and booking. Nobody will be waiting for you.'],
    ['Who can write reviews?', 'Only someone with a booking that has started, once for each listing.'],
    ['Does SOS contact the police for me?', 'No. It opens your phone dialer with 112 and prepares a message for your contact. You press call and send.']
  ]
  return (
    <div className="page max-w-[760px] pt-9"><h1 className="text-[36px]">Questions and answers</h1>
      <div className="mt-6 divide-y border-y">{questions.map(([q, a]) => <details key={q} className="group py-1"><summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">{q}<span aria-hidden="true" className="text-2xl font-normal transition-transform group-open:rotate-45">+</span></summary><p className="pb-5 pr-8">{a}</p></details>)}</div>
      <section id="privacy" className="mt-12 scroll-mt-24"><h2 className="text-[26px]">Your data</h2><div className="mt-4 space-y-3"><p>We keep your name, email, phone number, emergency contacts, bookings, plans, reviews and listings. Your password is stored scrambled, so nobody can read it.</p><p>A host sees your name, phone number and note when you book with them. Reviews show your first name.</p><p>When you press an SOS option, we record the time and your location if you allowed it. Only admins can open these records, each look is logged, and they are deleted after 30 days.</p><p>You can delete your account, and everything above with it, in <Link to="/account" className="link">Account</Link>.</p></div></section></div>
  )
}

export const NotFoundPage = () => (
  <div className="page grid items-center gap-8 pt-14 text-center md:grid-cols-2 md:text-left"><div><h1 className="text-[40px]">This road ends here</h1><p className="mt-3 text-lg text-ink-soft">The page does not exist, or it has moved.</p><Link to="/" className="btn-main mt-6">Back to the start</Link></div><div className="aspect-[4/3] overflow-hidden rounded-3xl"><Scene name="dunes" tone="dusk" /></div></div>
)
