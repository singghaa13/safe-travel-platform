import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api, { refresh, setAccessToken, storage } from './api'

const SessionContext = createContext(null)
export const useSession = () => useContext(SessionContext)

// Only says that it is worth asking the server who this is
const SIGNED_IN = 'signedIn'

export const SessionProvider = ({ children }) => {
  const [user, setUserState] = useState(null)
  const [ready, setReady] = useState(() => !storage.get(SIGNED_IN))
  const [notice, setNotice] = useState(null)
  const [sosOpen, setSosOpen] = useState(false)
  const timer = useRef()
  const navigate = useNavigate()
  const location = useLocation()

  const setUser = useCallback((next) => {
    next ? storage.set(SIGNED_IN, '1') : storage.remove(SIGNED_IN)
    setUserState(next)
  }, [])

  const notify = useCallback((text, kind = 'ok') => {
    clearTimeout(timer.current)
    setNotice({ text, kind })
    timer.current = setTimeout(() => setNotice(null), 4500)
  }, [])

  const signIn = useCallback(({ user: next, token }) => { setAccessToken(token); setUser(next) }, [setUser])

  const signOut = useCallback(async () => {
    await api.post('/auth/logout').catch(() => {})
    setAccessToken(null)
    setUser(null)
  }, [setUser])

  // On opening the page, pick up the session from the cookie
  useEffect(() => {
    if (storage.get(SIGNED_IN)) {
      refresh().then(setUser).catch(error => { if (error.response?.status === 401) setUser(null) }).finally(() => setReady(true))
    }
    const signedOut = () => setUser(null)
    window.addEventListener('signed-out', signedOut)
    return () => window.removeEventListener('signed-out', signedOut)
  }, [setUser])

  const askToLogIn = useCallback(() => {
    navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`)
  }, [navigate, location])

  const toggleSaved = useCallback(async (listing) => {
    if (!user) return askToLogIn()
    const saved = !user.wishlist?.includes(listing.id)
    try {
      const { data, message } = await api.put(`/users/wishlist/${listing.id}`, { saved })
      setUser(data)
      notify(message)
    } catch (error) { notify(error.message, 'error') }
  }, [user, askToLogIn, notify, setUser])

  const value = useMemo(() => ({ user, ready, setUser, signIn, signOut, notify, notice, askToLogIn, toggleSaved, sosOpen, setSosOpen }),
    [user, ready, setUser, signIn, signOut, notify, notice, askToLogIn, toggleSaved, sosOpen])
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

// Loads data for a page: { data, error, loading, reload }
export const useLoad = (load, deps) => {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const [turn, setTurn] = useState(0)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(load, deps)
  useEffect(() => {
    let current = true
    setState(old => ({ ...old, loading: true, error: null }))
    run().then(data => current && setState({ data, error: null, loading: false }))
      .catch(error => current && setState({ data: null, error, loading: false }))
    return () => { current = false }
  }, [run, turn])
  return { ...state, reload: () => setTurn(n => n + 1) }
}
