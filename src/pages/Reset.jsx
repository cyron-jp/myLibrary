import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import api, { errMsg } from '../api'

export default function Reset() {
  // REACT ROUTER: yung token ng reset link nasa hash ng URL (#access_token=...), kukunin natin dito
  const { hash } = useLocation()
  const token = new URLSearchParams(hash.slice(1)).get('access_token')
  // HOOKS (useState): bagong password, confirm, mensahe, at kung tapos na
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [err, setErr] = useState('')
  const [done, setDone] = useState(false)

  const submit = async (e) => {
    e.preventDefault(); setErr('')
    // Validation: 6+ characters at dapat pareho
    if (pw.length < 6) return setErr('Password needs at least 6 characters.')
    if (pw !== pw2) return setErr('The two passwords do not match.')
    try {
      // AXIOS: PUT ng bagong password gamit yung token galing sa email link
      await api.put('/auth/v1/user', { password: pw }, { headers: { Authorization: `Bearer ${token}` } })
      setDone(true)
    } catch (e) { setErr(errMsg(e)) }
  }

  return (
    <div className="rise card mx-auto mt-6 max-w-md p-6 sm:p-8">
      <img src="/logo.png" alt="MyLibrary logo" className="mx-auto h-16 w-16 rounded-2xl shadow" />
      {done ? (
        <div className="text-center">
          <h1 className="mt-3 text-2xl font-bold text-cocoa">Password updated</h1>
          <p className="mt-2 text-sm text-ink/70">You can now log in with your new password.</p>
          <Link to="/login" className="btn mt-5 inline-block">Go to log in</Link>
        </div>
      ) : !token ? (
        <div className="text-center">
          <h1 className="mt-3 text-2xl font-bold text-cocoa">Link not valid</h1>
          <p className="mt-2 text-sm text-ink/70">This reset link is invalid or has expired. Request a new one from the log in page.</p>
          <Link to="/login" className="btn mt-5 inline-block">Back to log in</Link>
        </div>
      ) : (
        <>
          <h1 className="mt-3 text-center text-2xl font-bold text-cocoa">Choose a new password</h1>
          <form className="mt-6 space-y-4" onSubmit={submit}>
            <div><label className="label">New password</label><input className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
            <div><label className="label">Confirm password</label><input className="input" type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} /></div>
            {err && <p className="rounded-xl bg-rust/10 px-3 py-2 text-sm text-rust">{err}</p>}
            <button className="btn w-full">Update password</button>
          </form>
        </>
      )}
    </div>
  )
}
