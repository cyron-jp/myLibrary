import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errMsg } from '../api'
import Cover from '../components/Cover'
import Status from '../components/Status'

export default function MyLoans() {
  // HOOKS (useState + useEffect): listahan ng loans ng customer at message
  const [loans, setLoans] = useState([])
  const [msg, setMsg] = useState('')

  // AXIOS: kinukuha yung loans (kasama detalye ng libro). Sa database naka-limit na sa sarili mong loans lang
  const load = () => api.get('/rest/v1/loans', { params: { select: '*,books(id,title,author,category,cover)', order: 'created_at.desc' } }).then((r) => setLoans(r.data)).catch((e) => setMsg(errMsg(e)))
  useEffect(() => { load() }, [])

  const giveBack = async (id) => {
    try {
      // AXIOS: PATCH para i-update yung status ng loan papuntang returned
      await api.patch('/rest/v1/loans', { status: 'returned' }, { params: { id: `eq.${id}` } })
      setMsg('Book returned. Thank you!')
      load()
    } catch (e) { setMsg(errMsg(e)) }
  }

  const daysLeft = (d) => Math.ceil((new Date(d) - Date.now()) / 864e5)
  const active = loans.filter((l) => l.status === 'pending' || l.status === 'borrowed')
  const history = loans.filter((l) => l.status === 'returned' || l.status === 'rejected')

  const Row = ({ l }) => {
    const left = l.status === 'borrowed' ? daysLeft(l.due_at) : null
    return (
      <div className="card flex items-center gap-4 p-3 sm:p-4">
        <Cover b={l.books} className="aspect-[2/3] w-14 shrink-0 rounded-md shadow sm:w-16" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-serif text-lg font-bold">{l.books.title}</p>
          <p className="truncate text-sm text-brown">{l.books.author}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
            <Status s={l.status} />
            {left !== null && <span className={left < 0 ? 'font-semibold text-rust' : 'text-ink/60'}>{left < 0 ? `Overdue by ${-left} ${-left === 1 ? 'day' : 'days'}` : `Due ${new Date(l.due_at).toLocaleDateString()} (${left} ${left === 1 ? 'day' : 'days'} left)`}</span>}
            {l.status === 'pending' && <span className="text-ink/60">Waiting for the librarian</span>}
          </div>
        </div>
        {l.status === 'borrowed' && <button className="btn shrink-0" onClick={() => giveBack(l.id)}>Return</button>}
      </div>
    )
  }

  return (
    <div className="rise">
      <h1 className="text-4xl font-bold text-cocoa">My Loans</h1>
      <p className="mt-1 text-ink/60">Your requests, current books, and past reads.</p>
      {msg && <p className="notice mt-4">{msg}</p>}
      {loans.length === 0 ? (
        <div className="card mt-6 py-14 text-center">
          <p className="font-serif text-xl font-bold text-cocoa">Your shelf is empty</p>
          <p className="mt-1 text-sm text-ink/60">Find something good to read.</p>
          <Link to="/books" className="btn mt-4 inline-block">Browse books</Link>
        </div>
      ) : (
        <>
          <h2 className="mb-3 mt-8 text-xl font-bold text-cocoa">Active</h2>
          <div className="space-y-3">{active.length ? active.map((l) => <Row key={l.id} l={l} />) : <p className="text-sm text-ink/50">No active loans.</p>}</div>
          {history.length > 0 && (
            <>
              <h2 className="mb-3 mt-8 text-xl font-bold text-cocoa">History</h2>
              <div className="space-y-3">{history.map((l) => <Row key={l.id} l={l} />)}</div>
            </>
          )}
        </>
      )}
    </div>
  )
}
