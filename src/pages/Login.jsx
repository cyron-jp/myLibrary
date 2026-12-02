import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import api, { getProfile, errMsg } from '../api'
import { useAuth } from '../authStore'

const spines = ['bg-tan', 'bg-brown', 'bg-sand', 'bg-clay', 'bg-moss', 'bg-cream', 'bg-rust']
const titles = { login: 'Welcome back', signup: 'Create your account', forgot: 'Reset your password' }

export default function Login() {
  const { token, user, setAuth } = useAuth()
  // HOOKS (useState): laman ng form, mode (login/signup/forgot), admin mode, bilang ng tap sa logo, at mga mensahe
  const [f, setF] = useState({ name: '', email: '', password: '' })
  const [mode, setMode] = useState('login')
  const [admin, setAdmin] = useState(false)
  const [taps, setTaps] = useState(0)
  const [hint, setHint] = useState('')
  const [show, setShow] = useState(false)
  const [err, setErr] = useState('')
  const [info, setInfo] = useState('')

  // REACT ROUTER: pag naka-login na, ihahatid sa tamang page depende sa role
  if (token && user) return <Navigate to={user.role === 'admin' ? '/admin' : '/books'} replace />

  // Sikreto: 7 beses i-tap yung logo, parang developer options sa Android. May countdown pagdating ng 3rd tap
  const tap = () => {
    const n = taps + 1
    if (n < 7) { setTaps(n); return setHint(n >= 3 ? `${7 - n} more ${7 - n === 1 ? 'tap' : 'taps'} to go...` : '') }
    setTaps(0); setErr(''); setInfo(''); setMode('login'); setAdmin(!admin)
    setHint(admin ? '' : 'Staff access unlocked')
  }
  const go = (m) => { setMode(m); setErr(''); setInfo('') }
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setInfo('')
    const { name, email, password } = f
    // Validation bago ipadala sa backend
    if (!email.includes('@')) return setErr('Enter a valid email address.')
    try {
      if (mode === 'forgot') {
        // AXIOS: humihingi ng reset link sa email. Yung redirect_to ang page na babalikan ng link (/reset)
        await api.post('/auth/v1/recover', { email }, { params: { redirect_to: `${window.location.origin}/reset` } })
        return setInfo('If that email has an account, a reset link is on its way. Check your inbox.')
      }
      if (password.length < 6 || (mode === 'signup' && !name.trim())) return setErr('Check your details. Password needs at least 6 characters.')
      // AXIOS: login o register request sa backend
      const { data } = mode === 'signup'
        ? await api.post('/auth/v1/signup', { email, password, data: { name } })
        : await api.post('/auth/v1/token', { email, password }, { params: { grant_type: 'password' } })
      if (!data.access_token) return setErr('Please confirm your email first, then log in.')
      const p = await getProfile(data.access_token)
      // Admin mode = admin lang pwede, normal mode = customer lang. Pareho ng generic na error para walang clue
      if ((p.role === 'admin') !== admin) return setErr('Invalid email or password.')
      setAuth(data.access_token, p)
    } catch (e) { setErr(errMsg(e)) }
  }

  return (
    <div className="rise mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
      <div className={`relative hidden flex-col justify-between overflow-hidden rounded-3xl p-10 text-cream md:flex ${admin ? 'bg-ink' : 'bg-cocoa'}`}>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-tan">{admin ? 'Staff access' : 'MyLibrary'}</p>
          <h2 className="mt-4 text-4xl font-bold leading-tight">{admin ? 'Keep the shelves in order.' : 'Every great story starts with a borrowed book.'}</h2>
        </div>
        <div className="flex items-end gap-2">
          {[70, 110, 88, 130, 96, 120, 80].map((h, i) => <span key={i} style={{ height: h }} className={`w-8 rounded-t-md ${spines[i]}`} />)}
        </div>
      </div>

      <div className={`rounded-3xl border p-6 shadow-sm sm:p-8 ${admin ? 'border-ink bg-ink text-cream' : 'card'}`}>
        <img src="/logo.png" alt="MyLibrary logo" onClick={tap} className="mx-auto h-16 w-16 cursor-pointer select-none rounded-2xl shadow" />
        <p className="mt-2 h-4 text-center text-xs text-tan">{hint}</p>
        <h1 className="mt-1 text-center text-2xl font-bold">{admin ? 'Staff access' : titles[mode]}</h1>
        {mode === 'forgot' && <p className="mt-1 text-center text-sm text-ink/60">Enter your email and we will send you a link.</p>}
        <form className="mt-6 space-y-4" onSubmit={submit}>
          {mode === 'signup' && <div><label className="label">Full name</label><input className="input" placeholder="Juan Dela Cruz" value={f.name} onChange={set('name')} /></div>}
          <div><label className="label">Email</label><input className="input" type="email" placeholder="you@email.com" value={f.email} onChange={set('email')} /></div>
          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between">
                <label className="label">Password</label>
                {mode === 'login' && !admin && <button type="button" className="mb-1 text-xs font-semibold text-cocoa underline" onClick={() => go('forgot')}>Forgot password?</button>}
              </div>
              <div className="relative">
                <input className="input pr-16" type={show ? 'text' : 'password'} placeholder="At least 6 characters" value={f.password} onChange={set('password')} />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-cocoa" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
              </div>
            </div>
          )}
          {err && <p className="rounded-xl bg-rust/10 px-3 py-2 text-sm text-rust">{err}</p>}
          {info && <p className="notice">{info}</p>}
          <button className={`btn w-full ${admin ? 'bg-brown hover:bg-clay' : ''}`}>{mode === 'signup' ? 'Sign up' : mode === 'forgot' ? 'Send reset link' : 'Log in'}</button>
        </form>
        {!admin && (
          <button className="mt-5 w-full text-sm text-cocoa underline" onClick={() => go(mode === 'login' ? 'signup' : 'login')}>
            {mode === 'login' ? 'No account yet? Sign up' : mode === 'signup' ? 'Already have an account? Log in' : 'Back to log in'}
          </button>
        )}
      </div>
    </div>
  )
}
