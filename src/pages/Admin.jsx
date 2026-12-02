import { useEffect, useState } from 'react'
import api, { errMsg } from '../api'
import { useBooks } from '../bookStore'
import Cover from '../components/Cover'
import Status from '../components/Status'

const empty = { title: '', author: '', category: '', description: '', copies: 1 }
const tabs = ['Requests', 'Loans', 'Books']

export default function Admin() {
  const { books, fetchBooks } = useBooks()
  // HOOKS (useState): loans, tab, message, form ng libro, id ng ine-edit, napiling cover, at preview nito
  const [loans, setLoans] = useState([])
  const [tab, setTab] = useState('Requests')
  const [msg, setMsg] = useState('')
  const [f, setF] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [file, setFile] = useState(null)
  const [prev, setPrev] = useState('')
  const [k, setK] = useState(0)

  // AXIOS: kinukuha lahat ng loans kasama pangalan ng borrower at libro. Admin lang ang makakakita ng lahat
  const loadLoans = () => api.get('/rest/v1/loans', { params: { select: '*,books(id,title,category,cover),profiles(name)', order: 'created_at.desc' } }).then((r) => setLoans(r.data)).catch((e) => setMsg(errMsg(e)))
  // HOOKS (useEffect): load ng data pagbukas ng dashboard
  useEffect(() => { fetchBooks(); loadLoans() }, [])

  // isang function para sa lahat ng request: kung ok, refresh ng data. Kung hindi, ipakita yung error
  const act = async (req) => {
    try { await req; setMsg(''); fetchBooks(); loadLoans(); return true }
    catch (e) { setMsg(errMsg(e)); return false }
  }
  // AXIOS: approve o reject ng request
  const decide = (id, status) => act(api.patch('/rest/v1/loans', { status }, { params: { id: `eq.${id}` } }))
  // AXIOS: ina-upload yung cover sa storage ng backend, tapos ibabalik yung public link
  const upload = async (img) => {
    const name = `${Date.now()}-${img.name.replace(/[^\w.]/g, '_')}`
    await api.post(`/storage/v1/object/covers/${name}`, img, { headers: { 'Content-Type': img.type } })
    return `${api.defaults.baseURL}/storage/v1/object/public/covers/${name}`
  }
  const reset = () => { setF(empty); setEditId(null); setFile(null); setPrev(''); setK(k + 1) }
  const pick = (e) => { const x = e.target.files[0]; setFile(x || null); setPrev(x ? URL.createObjectURL(x) : '') }
  const set = (key) => (e) => setF({ ...f, [key]: e.target.value })

  // AXIOS: PATCH pag edit, POST pag bago, DELETE pag buburahin
  const saveBook = async (e) => {
    e.preventDefault()
    const copies = Number(f.copies)
    if (!f.title.trim() || !f.author.trim() || !f.category.trim() || copies < 1) return setMsg('Fill in the title, author, and category. Copies must be at least 1.')
    if (file && (!file.type.startsWith('image/') || file.size > 2e6)) return setMsg('The cover must be an image smaller than 2 MB.')
    const ok = await act((async () => {
      const body = { title: f.title, author: f.author, category: f.category, description: f.description, cover: file ? await upload(file) : f.cover || null }
      return editId ? api.patch('/rest/v1/books', body, { params: { id: `eq.${editId}` } }) : api.post('/rest/v1/books', { ...body, copies, available: copies })
    })())
    if (ok) reset()
  }
  const delBook = (id) => window.confirm('Delete this book and its loan history?') && act(api.delete('/rest/v1/books', { params: { id: `eq.${id}` } }))

  const pending = loans.filter((l) => l.status === 'pending')
  const stats = [
    ['Titles', books.length],
    ['Copies available', books.reduce((s, b) => s + b.available, 0)],
    ['Pending requests', pending.length],
    ['Currently borrowed', loans.filter((l) => l.status === 'borrowed').length],
  ]
  const shown = tab === 'Requests' ? pending : loans

  return (
    <div className="rise">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-brown">Staff only</p>
      <h1 className="text-4xl font-bold text-cocoa">Admin dashboard</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([t, n], i) => (
          <div key={t} className={`rounded-2xl p-5 ${i === 2 && n > 0 ? 'bg-rust text-cream' : 'bg-ink text-cream'}`}>
            <p className="font-serif text-4xl font-bold">{n}</p><p className="mt-1 text-sm text-tan">{t}</p>
          </div>
        ))}
      </div>

      <div className="mb-5 mt-8 flex gap-2 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t} className={`chip shrink-0 ${tab === t ? 'chip-on' : ''}`} onClick={() => setTab(t)}>
            {t}{t === 'Requests' && pending.length > 0 && <span className="ml-2 rounded-full bg-rust px-2 py-0.5 text-xs text-cream">{pending.length}</span>}
          </button>
        ))}
      </div>
      {msg && <p className="notice mb-4">{msg}</p>}

      {tab !== 'Books' && (
        <div className="space-y-3">
          {shown.length === 0 && <div className="card py-12 text-center text-ink/60">{tab === 'Requests' ? 'No pending requests. All caught up!' : 'No loans yet.'}</div>}
          {shown.map((l) => (
            <div key={l.id} className="card flex flex-wrap items-center gap-4 p-3 sm:p-4">
              <Cover b={l.books} className="aspect-[2/3] w-12 shrink-0 rounded-md shadow" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-serif text-lg font-bold">{l.books.title}</p>
                <p className="text-sm text-brown">{l.profiles?.name || 'Customer'} · {new Date(l.created_at).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <Status s={l.status} />
                {l.status === 'pending' && (
                  <>
                    <button className="btn" onClick={() => decide(l.id, 'borrowed')}>Approve</button>
                    <button className="btn-alt" onClick={() => decide(l.id, 'rejected')}>Reject</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'Books' && (
        <>
          <form className="card mb-6 grid gap-5 p-5 md:grid-cols-[190px_1fr]" onSubmit={saveBook}>
            <div>
              <Cover b={{ ...f, cover: prev || f.cover }} className="aspect-[2/3] w-full rounded-lg shadow-md" />
              <label className="btn-alt mt-3 block cursor-pointer text-center">
                {file ? 'Change cover' : 'Choose cover'}
                <input key={k} type="file" accept="image/*" className="hidden" onChange={pick} />
              </label>
              <p className="mt-1 text-center text-xs text-ink/50">Image, up to 2 MB</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className="label">Title</label><input className="input" value={f.title} onChange={set('title')} /></div>
              <div><label className="label">Author</label><input className="input" value={f.author} onChange={set('author')} /></div>
              <div><label className="label">Category</label><input className="input" value={f.category} onChange={set('category')} /></div>
              <div><label className="label">Copies</label><input className="input" type="number" min="1" disabled={!!editId} value={f.copies} onChange={set('copies')} /></div>
              <div className="sm:col-span-2"><label className="label">Description</label><textarea className="input min-h-28" value={f.description} onChange={set('description')} /></div>
              <div className="flex gap-2 sm:col-span-2">
                <button className="btn flex-1">{editId ? 'Save changes' : 'Add book'}</button>
                {editId && <button type="button" className="btn-alt" onClick={reset}>Cancel</button>}
              </div>
            </div>
          </form>
          <div className="space-y-3">
            {books.map((b) => (
              <div key={b.id} className="card flex flex-wrap items-center gap-4 p-3 sm:p-4">
                <Cover b={b} className="aspect-[2/3] w-12 shrink-0 rounded-md shadow" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-serif text-lg font-bold">{b.title}</p>
                  <p className="text-sm text-brown">{b.author} · {b.category} · {b.available}/{b.copies} available</p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-alt" onClick={() => { setEditId(b.id); setF(b); setFile(null); setPrev(''); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Edit</button>
                  <button className="btn-alt text-rust" onClick={() => delBook(b.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
