import BookCard from './BookCard'

const grid = 'grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4'

export default function BookGrid({ list, loading, onOpen, onBorrow, empty = 'No books found. Try a different search.' }) {
  if (loading) return <div className={grid}>{[...Array(8)].map((_, i) => <div key={i} className="aspect-[2/3] animate-pulse rounded-xl bg-sand" />)}</div>
  if (!list.length) return <div className="card py-14 text-center text-ink/60">{empty}</div>
  return <div className={`${grid} rise`}>{list.map((b) => <BookCard key={b.id} b={b} onOpen={onOpen} onBorrow={onBorrow} />)}</div>
}
