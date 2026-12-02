const tones = ['bg-cocoa', 'bg-clay', 'bg-ink', 'bg-moss', 'bg-brown', 'bg-rust']

// kung walang in-upload na cover, gagawa tayo ng sariling book cover. Kulay depende sa id ng libro
export default function Cover({ b, className = '', style }) {
  if (b.cover) return <img src={b.cover} alt={b.title} loading="lazy" className={`bg-sand object-cover ${className}`} style={style} />
  return (
    <div style={style} className={`flex flex-col justify-between overflow-hidden border-l-8 border-black/20 p-3 text-cream ${tones[(b.id || 0) % tones.length]} ${className}`}>
      <span className="text-[9px] font-semibold uppercase tracking-widest opacity-70">{b.category || 'Category'}</span>
      <span className="font-serif text-sm font-bold leading-tight">{b.title || 'Book title'}</span>
      <span className="text-[10px] opacity-80">{b.author || 'Author'}</span>
    </div>
  )
}
