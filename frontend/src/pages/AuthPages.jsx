import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import Scene from '../components/Scene'
import { Field, FormError } from '../components/ui'
import { useSession } from '../lib/session'
import api from '../lib/api'

// Only ever go back to a page inside this app
const safeNext = (value) => (value && /^\/(?![/\\])/.test(value) ? value : '/')

const Frame = ({ title, children, scene, tone }) => (
  <div className="page grid gap-12 pt-8 lg:grid-cols-2 lg:pt-12">
    <div className="mx-auto w-full max-w-md lg:py-8"><h1 className="mb-6 text-[34px]">{title}</h1>{children}</div>
    <div className="hidden min-h-[560px] overflow-hidden rounded-b-3xl rounded-t-[280px] lg:block"><Scene name={scene} tone={tone} /></div>
  </div>
)

const useForm = (initial, send) => {
  const [values, setValues] = useState(initial)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const bind = (name) => ({ name, value: values[name], onChange: e => setValues(old => ({ ...old, [name]: e.target.value })) })
  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try { await send(values) } catch (problem) { setError(problem.message) } finally { setBusy(false) }
  }
  return { values, bind, submit, error, busy }
}

export const LoginPage = () => {
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const navigate = useNavigate()
  const { user, signIn, notify } = useSession()
  const form = useForm({ email: '', password: '' }, async (values) => {
    const { data } = await api.post('/auth/login', values)
    signIn(data)
    notify(`Welcome back, ${data.user.firstName}`)
    navigate(next, { replace: true })
  })
  const [show, setShow] = useState(false)
  if (user) return <Navigate to={next} replace />
  return (
    <Frame title="Log in" scene="lake" tone="dawn">
      <form onSubmit={form.submit} className="space-y-4">
        <FormError>{form.error}</FormError>
        <Field label="Email" type="email" autoComplete="email" required {...form.bind('email')} />
        <Field label="Password" type={show ? 'text' : 'password'} autoComplete="current-password" required {...form.bind('password')} />
        <div className="flex items-center justify-between gap-4">
          <label className="flex min-h-[44px] items-center gap-2.5"><input type="checkbox" className="h-5 w-5 accent-mor-600" checked={show} onChange={e => setShow(e.target.checked)} />Show password</label>
          <Link to="/forgot-password" className="link">Forgot it?</Link>
        </div>
        <button className="btn-main w-full" disabled={form.busy}>{form.busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="mt-6">New here? <Link to={`/register?next=${encodeURIComponent(next)}`} className="link">Create an account</Link></p>
    </Frame>
  )
}

export const RegisterPage = () => {
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const navigate = useNavigate()
  const { user, signIn, notify } = useSession()
  const form = useForm({ firstName: '', lastName: '', email: '', phone: '', password: '' }, async (values) => {
    const { data } = await api.post('/auth/register', values)
    signIn(data)
    notify(`Welcome, ${data.user.firstName}. Next, add an emergency contact in Account.`)
    navigate(next, { replace: true })
  })
  if (user) return <Navigate to={next} replace />
  return (
    <Frame title="Create your account" scene="haveli" tone="dusk">
      <form onSubmit={form.submit} className="space-y-4">
        <FormError>{form.error}</FormError>
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name" autoComplete="given-name" required maxLength="50" {...form.bind('firstName')} />
          <Field label="Last name" autoComplete="family-name" required maxLength="50" {...form.bind('lastName')} />
        </div>
        <Field label="Email" type="email" autoComplete="email" required {...form.bind('email')} />
        <Field label="Mobile number" type="tel" autoComplete="tel" required placeholder="98765 43210" hint="Outside India, start with + and the country code." {...form.bind('phone')} />
        <Field label="Password" type="password" autoComplete="new-password" required minLength="8" maxLength="72" hint="At least 8 characters." {...form.bind('password')} />
        <button className="btn-main w-full" disabled={form.busy}>{form.busy ? 'Creating…' : 'Create account'}</button>
      </form>
      <p className="mt-6">Already have one? <Link to={`/login?next=${encodeURIComponent(next)}`} className="link">Log in</Link></p>
    </Frame>
  )
}

export const ForgotPasswordPage = () => {
  const [sent, setSent] = useState(false)
  const form = useForm({ email: '' }, async (values) => { await api.post('/auth/forgot-password', values); setSent(true) })
  return (
    <Frame title="Reset your password" scene="river" tone="dawn">
      {sent ? <div role="status" className="space-y-3 text-lg"><p>If that email has an account, a reset link has been created. It works for one hour.</p><p className="rounded-xl bg-genda-100 p-4 text-[17px]">Email sending is not set up yet. While you are developing, the link is printed in the backend window.</p></div>
        : <form onSubmit={form.submit} className="space-y-4"><FormError>{form.error}</FormError><Field label="Email" type="email" autoComplete="email" required {...form.bind('email')} /><button className="btn-main w-full" disabled={form.busy}>Get a reset link</button></form>}
      <p className="mt-6"><Link to="/login" className="link">Back to log in</Link></p>
    </Frame>
  )
}

export const ResetPasswordPage = () => {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { notify } = useSession()
  const form = useForm({ password: '' }, async ({ password }) => {
    const { message } = await api.post('/auth/reset-password', { token: params.get('token') ?? '', password })
    notify(message)
    navigate('/login')
  })
  return (
    <Frame title="Choose a new password" scene="river" tone="dawn">
      <form onSubmit={form.submit} className="space-y-4"><FormError>{form.error}</FormError><Field label="New password" type="password" autoComplete="new-password" required minLength="8" maxLength="72" hint="At least 8 characters." {...form.bind('password')} /><button className="btn-main w-full" disabled={form.busy}>Save password</button></form>
    </Frame>
  )
}
