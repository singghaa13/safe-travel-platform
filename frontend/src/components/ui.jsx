import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router-dom'
import { MinusIcon, PlusIcon, XMarkIcon } from '@heroicons/react/24/outline'
import Scene from './Scene'

const AVATAR_COLOURS = ['#0A6A70', '#A3345C', '#8A5200', '#41507F', '#3D6B45', '#8C4330']
export const Avatar = ({ name = '?', className = 'h-12 w-12 text-lg' }) => {
  const colour = AVATAR_COLOURS[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % AVATAR_COLOURS.length]
  return (
    <span aria-hidden="true" style={{ background: colour }} className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold leading-none text-white ${className}`}>
      {name.split(' ').map(word => word[0]).slice(0, 2).join('').toUpperCase()}
    </span>
  )
}

export const Picture = ({ listing, index = 0, label }) =>
  listing.images?.[index]
    ? <img src={listing.images[index]} alt={label ?? listing.title} className="h-full w-full object-cover" />
    : <Scene name={listing.scene} tone={listing.tone} label={label ?? `Illustration of ${listing.city}`} />

export const Field = ({ label, hint, as: Tag = 'input', children, className = '', ...props }) => {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-medium leading-snug">{label}</label>
      <Tag id={id} className="field" aria-describedby={hint ? `${id}h` : undefined} {...props}>{children}</Tag>
      {hint && <p id={`${id}h`} className="mt-1.5 text-[15px] text-ink-soft">{hint}</p>}
    </div>
  )
}

export const Stepper = ({ label, value, onChange, min = 1, max = 20 }) => (
  <div className="flex items-center justify-between gap-4">
    <span className="font-medium">{label}</span>
    <span className="flex items-center gap-3">
      <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)} className="grid h-10 w-10 place-items-center rounded-full border border-ink/40 hover:border-ink disabled:opacity-30"><MinusIcon className="h-4 w-4" /></button>
      <output className="w-6 text-center tabular-nums">{value}</output>
      <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)} className="grid h-10 w-10 place-items-center rounded-full border border-ink/40 hover:border-ink disabled:opacity-30"><PlusIcon className="h-4 w-4" /></button>
    </span>
  </div>
)

export const Sheet = ({ open, onClose, title, children }) => {
  const ref = useRef()
  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])
  return (
    <dialog ref={ref} onClose={onClose} onClick={e => e.target === ref.current && onClose()} aria-label={title}
      className="m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-3xl p-0 text-ink shadow-float sm:m-auto sm:max-w-lg sm:rounded-3xl">
      {open && <div className="p-5 sm:p-7">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-2xl">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-1 -mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-mist"><XMarkIcon className="h-6 w-6" /></button>
        </div>
        {children}
      </div>}
    </dialog>
  )
}

export const Empty = ({ title, children, to, action, onClick }) => (
  <div className="rounded-2xl border border-dashed border-ink/25 px-6 py-12 text-center">
    <h3 className="text-xl">{title}</h3>
    <p className="mx-auto mt-2 max-w-md text-ink-soft">{children}</p>
    {to && <Link to={to} className="btn-main mt-5">{action}</Link>}
    {onClick && <button type="button" onClick={onClick} className="btn-main mt-5">{action}</button>}
  </div>
)

export const Problem = ({ error, retry }) => (
  <div role="alert" className="rounded-2xl bg-sos-light px-6 py-8 text-center">
    <p className="font-medium">{error.message}</p>
    {retry && <button type="button" onClick={retry} className="btn-line mt-4">Try again</button>}
  </div>
)

export const FormError = ({ children }) => children ? <p role="alert" className="rounded-xl bg-sos-light px-4 py-3 font-medium text-sos-dark">{children}</p> : null
