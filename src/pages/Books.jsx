import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useBooks } from '../bookStore'
import useBorrow from '../useBorrow'
import BookGrid from '../components/BookGrid'
import BookModal from '../components/BookModal'

export default function Books() {
  const { books, loading, fetchBooks } = useBooks()
  const { msg, setMsg, borrow } = useBorrow()
  // REACT ROUTER: kinukuha yung ?q= at ?cat= galing sa link ng homepage
  const [params] = useSearchParams()
  // HOOKS (useState + useEffect): search, category filter, napiling libro, at pag-load ng libro
  const [q, setQ] = useState(params.get('q') || '')
  const [cat, setCat] = useState(params.get('cat') || 'All')
  const [sel, setSel] = useState(null)
  useEffect(() => { fetchBooks() }, [])

  const cats = ['All', ...new Set(books.map((b) => b.category))]
  const list = books.filter((b) => (cat === 'All' || b.category === cat) && `${b.title} ${b.author}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <div className="rise">
      <h1 className="text-4xl font-bold text-cocoa">The shelves</h1>
      <p className="mt-1 text-ink/60">Tap a book to see more, or borrow it right away.</p>
      <input className="input mt-5" placeholder="Search by title or author" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2">
        {cats.map((c) => <button key={c} className={`chip shrink-0 ${cat === c ? 'chip-on' : ''}`} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <p className="mb-4 mt-2 text-sm text-ink/50">{loading ? 'Loading books...' : `${list.length} ${list.length === 1 ? 'book' : 'books'}`}</p>
      {!sel && msg && <p className="notice mb-4">{msg}</p>}
      <BookGrid list={list} loading={loading} onOpen={(b) => { setMsg(''); setSel(b) }} onBorrow={borrow} />
      <BookModal b={sel} onClose={() => { setSel(null); setMsg('') }} onBorrow={borrow} notice={msg} />
    </div>
  )
}
