import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../authStore'

export default function Navbar() {
  const { user, token, logout } = useAuth()
  const go = useNavigate()
  // HOOKS (useState): bukas o sarado yung menu sa mobile
  const [open, setOpen] = useState(false)

  // REACT ROUTER: mga link ng navbar, nag-iiba depende sa role
  const links = [
    ['/', 'Home'],
    ['/books', 'Books'],
    ...(user?.role === 'customer' ? [['/loans', 'My Loans']] : []),
    ...(user?.role === 'admin' ? [['/admin', 'Dashboard']] : []),
  ]
  const out = () => { logout(); setOpen(false); go('/') }

  return (
    <header className="sticky top-0 z-20 border-b border-sand/80 bg-cream/90 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5">
          <img src="/logo.png" alt="MyLibrary logo" className="h-10 w-10 rounded-xl shadow-sm" />
          <span className="font-serif text-2xl font-bold tracking-tight text-cocoa">MyLibrary</span>
        </Link>
        <button className="grid h-10 w-10 place-items-center rounded-xl border border-tan/60 text-xl text-cocoa md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? '✕' : '☰'}</button>
        <div className={`${open ? 'flex' : 'hidden'} rise absolute left-0 top-full w-full flex-col gap-1 border-b border-sand bg-cream p-4 shadow-lg md:static md:flex md:w-auto md:animate-none md:flex-row md:items-center md:gap-2 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}
              className={({ isActive }) => `rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? 'bg-cocoa text-cream' : 'text-ink/70 hover:bg-sand'}`}>
              {label}
            </NavLink>
          ))}
          {token ? (
            <div className="mt-2 flex items-center gap-3 border-t border-sand pt-3 md:ml-2 md:mt-0 md:border-0 md:pt-0">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-tan font-bold text-cocoa">{(user?.name || '?')[0].toUpperCase()}</span>
              <span className="text-sm font-medium md:hidden lg:inline">{user?.name || 'Reader'}</span>
              <button className="btn-alt ml-auto" onClick={out}>Log out</button>
            </div>
          ) : (
            <Link to="/login" className="btn mt-2 text-center md:ml-2 md:mt-0" onClick={() => setOpen(false)}>Log in</Link>
          )}
        </div>
      </nav>
    </header>
  )
}
