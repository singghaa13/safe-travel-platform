import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChatBubbleLeftRightIcon, MapPinIcon, PhoneIcon } from '@heroicons/react/24/outline'
import { Sheet } from './ui'
import { useSession } from '../lib/session'
import api from '../lib/api'

export const HELPLINES = [
  ['112', 'All emergencies', 'Police, fire and ambulance'],
  ['181', 'Women helpline', 'Also 1091 for women in distress'],
  ['1363', 'Tourist helpline', 'Run by the Ministry of Tourism'],
  ['102', 'Ambulance', 'Also 108 in many states'],
  ['139', 'Railway helpline', 'Help on trains and at stations'],
  ['1098', 'Child helpline', 'For children in trouble'],
  ['14567', 'Elderline', 'For senior citizens']
]

// WhatsApp needs the country code. Contacts saved by the first version may lack it.
const whatsAppNumber = (phone) => phone.replace(/\D/g, '').replace(/^0?(\d{10})$/, '91$1')

const SosSheet = () => {
  const { user, sosOpen, setSosOpen } = useSession()
  const [place, setPlace] = useState(null)
  const [placeError, setPlaceError] = useState('')

  // Find the location as soon as the sheet opens, so the message is ready to send
  useEffect(() => {
    if (!sosOpen) return
    setPlace(null)
    setPlaceError('')
    if (!navigator.geolocation) return setPlaceError('This device cannot share its location.')
    let current = true
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => current && setPlace({ latitude: coords.latitude, longitude: coords.longitude }),
      () => current && setPlaceError('Location is off, so the message will not include it.'),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    )
    return () => { current = false }
  }, [sosOpen])

  const contacts = [user?.emergencyContacts?.primary, user?.emergencyContacts?.secondary].filter(c => c?.phone)
  const text = encodeURIComponent(`I need help.${user ? ` This is ${user.firstName}.` : ''} ${place ? `I am here: https://maps.google.com/?q=${place.latitude.toFixed(6)},${place.longitude.toFixed(6)}` : 'Please call me now.'}`)
  // Keeping a record must never delay the call
  const record = () => { api.post('/sos', place ?? {}).catch(() => {}) }

  return (
    <Sheet open={sosOpen} onClose={() => setSosOpen(false)} title="Get help now">
      <a href="tel:112" onClick={record} className="btn-sos min-h-[68px] w-full text-xl"><PhoneIcon className="h-6 w-6 stroke-2" />Call 112</a>
      <p className="mt-2 text-center text-[15px] text-ink-soft">Police, fire and ambulance, anywhere in India</p>

      <h3 className="mt-6 text-lg">Send your location</h3>
      <p role="status" className="mt-1 flex items-center gap-1.5 text-[15.5px] text-ink-soft"><MapPinIcon className="h-5 w-5 shrink-0" />{place ? 'Location found. It will be in the message.' : placeError || 'Finding your location…'}</p>
      {contacts.map(contact => (
        <div key={contact.phone} className="mt-3 rounded-xl border p-3.5">
          <p className="font-semibold">{contact.name} <span className="font-normal text-ink-soft">{contact.relationship}</span></p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <a className="btn-line px-2" href={`https://wa.me/${whatsAppNumber(contact.phone)}?text=${text}`} target="_blank" rel="noreferrer" onClick={record}>WhatsApp</a>
            <a className="btn-line px-2" href={`sms:${contact.phone}?body=${text}`} onClick={record}>SMS</a>
            <a className="btn-line px-2" href={`tel:${contact.phone}`} onClick={record}>Call</a>
          </div>
        </div>
      ))}
      {contacts.length === 0 && (
        <div className="mt-3">
          <a className="btn-line w-full" href={`https://wa.me/?text=${text}`} target="_blank" rel="noreferrer" onClick={record}><ChatBubbleLeftRightIcon className="h-5 w-5" />Choose someone on WhatsApp</a>
          <p className="mt-2 text-[15.5px] text-ink-soft"><Link to={user ? '/account#contacts' : '/login?next=/account%23contacts'} onClick={() => setSosOpen(false)} className="link">Add an emergency contact</Link> to reach them in one tap.</p>
        </div>
      )}
      <p className="mt-3 text-[15px] text-ink-soft">This opens a message for you to send. Nothing is sent by itself.</p>

      <h3 className="mt-6 text-lg">Other helplines</h3>
      <ul className="mt-2 grid grid-cols-2 gap-2">
        {HELPLINES.slice(1, 5).map(([number, name]) => <li key={number}><a href={`tel:${number}`} className="block rounded-xl border px-3.5 py-2.5 leading-tight hover:border-ink"><b className="text-lg font-semibold text-mor-600">{number}</b><span className="block text-[15px]">{name}</span></a></li>)}
      </ul>
    </Sheet>
  )
}

export default SosSheet
