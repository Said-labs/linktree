  'use client'
import { useState } from 'react'
import { formatDate } from '@/professional'
import type { Recommendation } from '@/lib/types'

export default function RecommendationCard({ item: r }: { item: Recommendation }) {
  const [open, setOpen] = useState(false)
  const long = r.content.length > 240
  return (
    <figure className="card p-4">
      <blockquote className="whitespace-pre-line text-sm leading-relaxed">{long && !open ? `${r.content.slice(0, 240)}…` : r.content}</blockquote>
      {long && <button type="button" className="text-sm underline" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Tutup' : 'Baca semua'}</button>}
      <figcaption className="mt-3 flex gap-3">
        {r.author_avatar_url && <img src={r.author_avatar_url} alt="" loading="lazy" className="h-10 w-10 rounded-full object-cover" />}
        <div>
          <p className="font-bold">{r.author_profile_url
            ? <a href={r.author_profile_url} target="_blank" rel="noopener noreferrer" className="underline">{r.author_name}</a>
            : r.author_name}</p>
          <p className="muted text-xs">{[r.author_position, r.author_company].filter(Boolean).join(' · ')}</p>
          <p className="muted text-xs">{[r.relationship, formatDate(r.given_at)].filter(Boolean).join(' · ')}</p>
        </div>
      </figcaption>
    </figure>
  )
}
