import { formatPeriod } from '@/professional'
import type { Experience } from '@/lib/types'

export default function JourneyCard({ item: x }: { item: Experience }) {
  const points = [...x.responsibilities, ...x.achievements]
  return (
    <li className="relative border-l-2 pb-4 pl-4" style={{ borderColor: 'var(--accent)' }}>
      <span aria-hidden className="absolute -left-[7px] top-5 h-3 w-3 rounded-full" style={{ background: 'var(--accent)' }} />
      <article className="card p-4">
        <div className="flex gap-3">
          {x.logo_url && <img src={x.logo_url} alt="" loading="lazy" className="h-12 w-12 rounded-lg object-contain" />}
          <div className="min-w-0">
            <h4 className="font-bold">{x.position}</h4>
            <p>{x.website_url
              ? <a href={x.website_url} target="_blank" rel="noopener noreferrer" className="underline">{x.institution}</a>
              : x.institution}</p>
            <p className="muted text-sm">
              {[formatPeriod(x.start_date, x.end_date, x.is_current), x.location, x.work_type].filter(Boolean).join(' · ')}
            </p>
            {x.is_current && <span className="badge">{x.type === 'education' ? 'Currently Studying' : 'Currently Active'}</span>}
          </div>
        </div>
        {(x.description || points.length > 0) && (
          <details className="mt-3">
            <summary className="cursor-pointer text-sm font-semibold">Lihat detail</summary>
            {x.description && <p className="mt-2 whitespace-pre-line">{x.description}</p>}
            {points.length > 0 && <ul className="mt-2 list-disc pl-5">{points.map((t, i) => <li key={i}>{t}</li>)}</ul>}
          </details>
        )}
      </article>
    </li>
  )
}  
