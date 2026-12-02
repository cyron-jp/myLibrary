import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useBooks } from '../bookStore'
import useBorrow from '../useBorrow'
import BookGrid from '../components/BookGrid'
import BookModal from '../components/BookModal'
import Cover from '../components/Cover'

const steps = [
  ['Search', 'Look up a title or an author, or browse by category.'],
  ['Request', 'Tap Borrow and the librarian reviews your request.'],
  ['Read and return', 'Keep it for 7 days, then mark it returned in My Loans.'],
]

export default function Home() {
  const { books, loading, fetchBooks } = useBooks()
  const { msg, setMsg, borrow } = useBorrow()
  const go = useNavigate()
  // HOOKS (useState + useEffect): search text, napiling libro, at pag-load ng mga libro pagbukas ng page
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(null)
  useEffect(() => { fetchBooks() }, [])

  const newest = [...books].sort((a, b) => b.id - a.id)
  const cats = [...new Set(books.map((b) => b.category))]
  const stats = [['Titles', books.length], ['Copies on the shelf', books.reduce((s, b) => s + b.available, 0)], ['Categories', cats.length]]

  return (
    <div className="rise space-y-12">
      <section className="grid items-center gap-8 overflow-hidden rounded-3xl bg-sand/70 px-6 py-10 sm:px-10 md:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-brown">Your campus library, online</p>
          <h1 className="mt-3 text-4xl font-bold leading-[1.1] text-cocoa sm:text-5xl">Find your next favorite book.</h1>
          <p className="mt-4 max-w-md text-ink/70">Browse the shelves, request a copy, and read it for a week. No lines, no paper slips.</p>
          {/* REACT ROUTER: useNavigate para dalhin ang search text sa Books page */}
          <form className="mt-6 flex max-w-md gap-2" onSubmit={(e) => { e.preventDefault(); go(`/books?q=${encodeURIComponent(q)}`) }}>
            <input className="input" placeholder="Search a title or author" value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="btn shrink-0">Search</button>
          </form>
        </div>
        <div className="relative mx-auto hidden h-72 w-64 md:block">
          {newest.slice(0, 3).map((b, i) => (
            <Cover key={b.id} b={b} className="absolute aspect-[2/3] w-36 rounded-lg shadow-xl shadow-cocoa/30 transition hover:z-10 hover:scale-105"
              style={{ left: i * 44, top: i * 16, transform: `rotate(${(i - 1) * 7}deg)` }} />
          ))}
        </div>
      </section>

      <section className="grid grid-cols-3 gap-3">
        {stats.map(([t, n]) => (
          <div key={t} className="card p-4 text-center sm:p-6"><p className="font-serif text-3xl font-bold text-cocoa sm:text-4xl">{n}</p><p className="mt-1 text-xs text-ink/60 sm:text-sm">{t}</p></div>
        ))}
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold text-cocoa">How it works</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {steps.map(([t, d], i) => (
            <div key={t} className="card p-5">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-cocoa font-serif font-bold text-cream">{i + 1}</span>
              <h3 className="mt-3 text-lg font-bold text-cocoa">{t}</h3>
              <p className="mt-1 text-sm text-ink/70">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {cats.length > 0 && (
        <section>
          <h2 className="mb-4 text-2xl font-bold text-cocoa">Browse by category</h2>
          <div className="flex flex-wrap gap-2">
            {cats.map((c) => <Link key={c} to={`/books?cat=${encodeURIComponent(c)}`} className="chip">{c}</Link>)}
          </div>
        </section>
      )}

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-2xl font-bold text-cocoa">Newly added</h2>
          <Link to="/books" className="text-sm font-semibold text-cocoa underline underline-offset-4">See all books</Link>
        </div>
        <BookGrid list={newest.slice(0, 4)} loading={loading} onOpen={setSel} onBorrow={borrow} />
      </section>

      <BookModal b={sel} onClose={() => { setSel(null); setMsg('') }} onBorrow={borrow} notice={msg} />
    </div>
  )
}
