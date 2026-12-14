import axios from 'axios'

// India's national emergency number; it also works from most mobile phones abroad.
export const EMERGENCY_NUMBER = '112'

// Every "Emergency SOS" button in the app goes through this component so that
// pressing it actually does something: it records the alert with the API (best
// effort) and opens the phone dialer with the emergency number.
const SosButton = ({ className = 'btn-safety', children, ...props }) => {
  const handleClick = () => {
    const confirmed = window.confirm(
      `Call emergency services (${EMERGENCY_NUMBER}) now?`
    )
    if (!confirmed) return

    // Recording the alert must never delay or block the call.
    const token = localStorage.getItem('token')
    axios
      .post(
        'http://localhost:5000/api/sos',
        { timestamp: new Date().toISOString() },
        token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
      )
      .catch(() => {})

    window.location.href = `tel:${EMERGENCY_NUMBER}`
  }

  return (
    <button type="button" className={className} onClick={handleClick} {...props}>
      {children}
    </button>
  )
}

export default SosButton
