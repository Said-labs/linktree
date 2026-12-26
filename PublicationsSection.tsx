  'use client'
import { useState } from 'react'
import PublicationCard from '@/PublicationCard'
import type { Publication } from '@/lib/types'

export default function PublicationsSection({ items }: { items: Publication[] }) {
  const [type, setType] = useState('all')
  if (!items.length) return null
  const types = ['all', ...Array.from(new Set(items.map(x => x.type)))]
  const shown = items
    .filter(x => type === 'all' || x.type === type)
    .sort((a, b) => Number(b.featured) - Number(a.featured))
  return (
    <section id="publications" className="space-y-3">
      <h2 className="text-lg font-bold">Publications & Achievements</h2>
      <div className="flex flex-wrap gap-2">
        {types.map(t => <button key={t} type="button" className="pill" data-active={type === t} onClick={() => setType(t)}>{t === 'all' ? 'Semua' : t}</button>)}
      </div>
      {shown.map(p => <PublicationCard key={p.id} item={p} />)}
    </section>
  )
}
