import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Navbar, { MobileTabs } from './components/Navbar'
import Footer from './components/Footer'
import SosSheet from './components/SosSheet'
import HomePage from './pages/HomePage'
import BrowsePage from './pages/BrowsePage'
import ListingPage from './pages/ListingPage'
import TripsPage from './pages/TripsPage'
import { PlannerPage, PlanPage } from './pages/PlannerPages'
import { HostPage, ListingFormPage } from './pages/HostPages'
import AdminPage from './pages/AdminPage'
import { AccountPage, SavedPage } from './pages/AccountPages'
import { ForgotPasswordPage, LoginPage, RegisterPage, ResetPasswordPage } from './pages/AuthPages'
import { HelpPage, NotFoundPage, SafetyPage } from './pages/InfoPages'
import { useSession } from './lib/session'
import { KIND_PATH } from './lib/format'

const Private = ({ children }) => {
  const { user, ready } = useSession()
  const { pathname, search, hash } = useLocation()
  if (!ready) return <p role="status" className="page pt-16 text-ink-soft">Loading…</p>
  return user ? children : <Navigate to={`/login?next=${encodeURIComponent(pathname + search + hash)}`} replace />
}

const App = () => {
  const { pathname, hash } = useLocation()
  const { notice } = useSession()
  useEffect(() => { if (!hash) window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main" className="flex-grow">
        <Routes>
          <Route path="/" element={<HomePage />} />
          {Object.entries(KIND_PATH).map(([kind, path]) => [
            <Route key={path} path={path} element={<BrowsePage key={kind} kind={kind} />} />,
            <Route key={`${path}/:id`} path={`${path}/:id`} element={<ListingPage kind={kind} />} />
          ])}
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/plans/:id" element={<Private><PlanPage /></Private>} />
          <Route path="/trips" element={<Private><TripsPage /></Private>} />
          <Route path="/saved" element={<Private><SavedPage /></Private>} />
          <Route path="/account" element={<Private><AccountPage /></Private>} />
          <Route path="/host" element={<HostPage />} />
          <Route path="/host/new" element={<Private><ListingFormPage /></Private>} />
          <Route path="/host/:id/edit" element={<Private><ListingFormPage /></Private>} />
          <Route path="/admin" element={<Private><AdminPage /></Private>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/safety" element={<SafetyPage />} />
          <Route path="/help" element={<HelpPage />} />
          {/* Addresses from the earlier version */}
          <Route path="/dashboard" element={<Navigate to="/trips" replace />} />
          <Route path="/trip-planner" element={<Navigate to="/planner" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      <MobileTabs />
      <SosSheet />
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:bottom-8">
        {notice && <p className={`rounded-xl px-5 py-3.5 font-medium text-white shadow-float ${notice.kind === 'error' ? 'bg-sos-dark' : 'bg-ink'}`}>{notice.text}</p>}
      </div>
    </div>
  )
}

export default App
