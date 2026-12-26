  import type { Profile } from '@/lib/types'

export default function ProfessionalHero({ profile: p, portfolioUrl }: { profile: Profile; portfolioUrl?: string }) {
  return (
    <header className="card overflow-hidden">
      {p.cover_url
        ? <img src={p.cover_url} alt="" className="h-36 w-full object-cover sm:h-48" />
        : <div className="h-28 w-full" style={{ background: 'var(--accent)' }} />}
      <div className="p-5">
        <img src={p.avatar_url || '/avatar.svg'} alt={`Foto ${p.name}`}
          className="-mt-16 h-24 w-24 rounded-full border-4 border-white bg-white object-cover" />
        <h1 className="mt-3 text-2xl font-bold">{p.name}</h1>
        {p.headline && <p className="font-semibold">{p.headline}</p>}
        {p.bio && <p className="muted mt-1">{p.bio.replaceAll('|', ' · ')}</p>}
        <p className="muted mt-1 text-sm">{[p.location, p.status].filter(Boolean).join(' · ')}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href="#contact" className="btn">Contact</a>
          {portfolioUrl && <a href={portfolioUrl} target="_blank" rel="noopener noreferrer" className="pill">View Portfolio</a>}
          {p.cv_url && <a href={p.cv_url} target="_blank" rel="noopener noreferrer" className="pill">Download CV</a>}
        </div>
      </div>
    </header>
  )
}
