import { Link } from 'react-router-dom'

const COLUMNS = [
  ['Explore', [['/stays', 'Stays'], ['/experiences', 'Experiences'], ['/companions', 'Companions'], ['/planner', 'Trip planner']]],
  ['Hosting', [['/host', 'List your place'], ['/host', 'Manage bookings']]],
  ['Help', [['/safety', 'Safety centre'], ['/help', 'Questions and answers'], ['/help#privacy', 'Your data']]]
]

const Footer = () => (
  <footer className="mt-20 border-t bg-mist pb-24 lg:pb-8">
    <div className="page grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
      <p className="col-span-2 max-w-xs text-ink-soft md:col-span-1"><b className="block text-lg font-semibold text-ink">Safe Travel</b>Homes, guides and good days out across India. In an emergency, call <a className="link" href="tel:112">112</a>.</p>
      {COLUMNS.map(([title, links]) => (
        <div key={title}><h2 className="text-base">{title}</h2><ul className="mt-3 space-y-2.5">{links.map(([to, name]) => <li key={name}><Link to={to} className="text-ink-soft hover:text-ink hover:underline">{name}</Link></li>)}</ul></div>
      ))}
    </div>
    <p className="page border-t pt-6 text-[15px] text-ink-soft">© {new Date().getFullYear()} Safe Travel. Listings marked “sample” are examples with invented hosts.</p>
  </footer>
)

export default Footer
