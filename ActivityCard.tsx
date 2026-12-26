  'use client'
import { useState } from 'react'
import { formatDate } from '@/professional'
import type { Activity, Profile } from '@/lib/types'

export default function ActivityCard({ item: a, profile }: { item: Activity; profile: Profile }) {
  const [open, setOpen] = useState(false)
  const text = a.description ?? ''
  const long = text.length > 220
  return (
    <article className="card p-4">
      <div className="flex items-center gap-3">
        <img src={profile.avatar_url || '/avatar.svg'} alt="" className="h-10 w-10 rounded-full object-cover" />
        <div className="min-w-0">
          <p className="font-bold">{profile.name}</p>
          {profile.headline && <p className="muted truncate text-xs">{profile.headline}</p>}
        </div>
      </div>
      <p className="muted mt-3 text-xs"><span className="badge">{a.type}</span> {formatDate(a.activity_date ?? a.published_at)}</p>
      <h3 className="mt-1 font-bold">{a.title}</h3>
      {text && <p className="mt-1 whitespace-pre-line text-sm">{long && !open ? `${text.slice(0, 220)}…` : text}</p>}
      {long && <button type="button" className="text-sm underline" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Tutup' : 'Read More'}</button>}
      {a.media_url && <img src={a.media_url} alt={a.title} loading="lazy" className="mt-3 aspect-video w-full rounded-lg object-cover" />}
      {a.external_url && <a href={a.external_url} target="_blank" rel="noopener noreferrer" className="mt-2 block text-sm underline">Baca selengkapnya</a>}
    </article>
  )
}
