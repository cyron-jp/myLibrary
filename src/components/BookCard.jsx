import Cover from './Cover'

export default function BookCard({ b, onOpen, onBorrow }) {
  return (
    <article className="group cursor-pointer" onClick={() => onOpen(b)}>
      <div className="relative overflow-hidden rounded-xl shadow-md shadow-cocoa/20 transition duration-300 group-hover:-translate-y-1.5 group-hover:shadow-xl">
        <Cover b={b} className="aspect-[2/3] w-full" />
        <span className={`absolute left-2 top-2 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow ${b.available ? 'bg-white/95 text-moss' : 'bg-ink/85 text-cream'}`}>
          {b.available ? `${b.available} available` : 'All borrowed'}
        </span>
      </div>
      <h3 className="mt-3 line-clamp-2 text-base font-bold leading-snug transition group-hover:text-cocoa">{b.title}</h3>
      <p className="text-sm text-brown">{b.author}</p>
      {onBorrow && (
        <button className="btn mt-2 w-full" disabled={!b.available} onClick={(e) => { e.stopPropagation(); onBorrow(b.id) }}>
          {b.available ? 'Borrow' : 'Unavailable'}
        </button>
      )}
    </article>
  )
}
