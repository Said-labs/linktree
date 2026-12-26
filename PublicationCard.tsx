  import { formatDate } from '@/professional'
import type { Publication } from '@/lib/types'

export default function PublicationCard({ item: p }: { item: Publication }) {
  const action = p.type === 'research' ? 'View Research'
    : p.type === 'publication' || p.type === 'paper' ? 'Read Publication' : 'View Achievement'
  return (
    <article className="card overflow-hidden" style={p.featured ? { borderColor: 'var(--accent)', borderWidth: 2 } : undefined}>
      {p.cover_url && <img src={p.cover_url} alt="" loading="lazy" className="aspect-video w-full object-cover" />}
      <div className="p-4">
        <p className="muted text-xs"><span className="badge">{p.type}</span> {formatDate(p.published_date)}</p>
        <h3 className="mt-1 font-bold">{p.title}</h3>
        <p className="muted text-sm">{[p.publisher, p.category].filter(Boolean).join(' · ')}</p>
        {p.authors.length > 0 && <p className="muted text-xs">{p.authors.join(', ')}</p>}
        {p.description && <p className="mt-2 line-clamp-3 text-sm">{p.description}</p>}
        {p.external_url && <a href={p.external_url} target="_blank" rel="noopener noreferrer" className="pill mt-3">{action}</a>}
      </div>
    </article>
  )
}
