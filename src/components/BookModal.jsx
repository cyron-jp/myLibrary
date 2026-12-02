import Cover from './Cover'

// expanded na view ng libro, mas malaki ang cover at kita ang description
export default function BookModal({ b, onClose, onBorrow, notice }) {
  if (!b) return null
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-ink/60 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div className="rise max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-paper shadow-2xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="grid gap-6 p-5 sm:grid-cols-[270px_1fr] sm:p-8">
          <Cover b={b} className="mx-auto aspect-[2/3] w-56 rounded-xl shadow-2xl shadow-cocoa/30 sm:w-full" />
          <div className="flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold text-cocoa">{b.category}</span>
              <button className="grid h-9 w-9 place-items-center rounded-full border border-tan/60 text-cocoa transition hover:bg-sand" onClick={onClose} aria-label="Close">✕</button>
            </div>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-cocoa">{b.title}</h2>
            <p className="mt-1 text-brown">by {b.author}</p>
            <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-ink/80">{b.description || 'No description has been added for this book yet.'}</p>
            <div className="mt-auto pt-6">
              <p className={`mb-3 text-sm font-semibold ${b.available ? 'text-moss' : 'text-rust'}`}>
                {b.available ? `${b.available} of ${b.copies} copies available` : `All ${b.copies} copies are borrowed`}
              </p>
              {notice && <p className="notice mb-3">{notice}</p>}
              {onBorrow && <button className="btn w-full" disabled={!b.available} onClick={() => onBorrow(b.id)}>{b.available ? 'Borrow this book' : 'Currently unavailable'}</button>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
