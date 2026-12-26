  'use client'
import { FormEvent, useEffect, useState } from 'react'
import ExperienceManager from '@/ExperienceManager'
import SkillManager from '@/SkillManager'
import RecommendationManager from '@/RecommendationManager'
import ActivityManager from '@/ActivityManager'
import PublicationManager from '@/PublicationManager'
import type { Profile } from '@/lib/types'

const KEYS = [['headline', 'Headline'], ['about', 'About'], ['cover_url', 'URL cover'], ['cv_url', 'URL CV']] as const

export default function ProfessionalAdmin({ profile, run }: { profile: Profile | null; run: (fn: () => Promise<void>, ok?: string) => Promise<void> }) {
  const [f, setF] = useState<Record<string, string>>({})
  useEffect(() => { setF(Object.fromEntries(KEYS.map(([k]) => [k, profile?.[k] ?? '']))) }, [profile])
  if (!profile) return null

  const save = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      const r = await fetch('/api/admin/crud', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ table: 'profile', action: 'update', id: 1, data: f }),
      })
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Gagal')
    })
  }

  return (
    <div className="space-y-4 md:col-span-2 xl:col-span-3">
      <form onSubmit={save} className="card grid gap-2 p-4">
        <h2 className="font-bold">Profil Profesional</h2>
        {KEYS.map(([k, label]) => (
          <label key={k} className="muted text-[0.75rem]">{label}
            {k === 'about'
              ? <textarea rows={4} className="field mt-1" value={f[k] ?? ''} onChange={e => setF({ ...f, [k]: e.target.value })} />
              : <input className="field mt-1" value={f[k] ?? ''} onChange={e => setF({ ...f, [k]: e.target.value })} />}
          </label>
        ))}
        <button className="btn justify-self-start">Simpan</button>
      </form>
      <ExperienceManager />
      <SkillManager />
      <RecommendationManager />
      <ActivityManager profile={profile} />
      <PublicationManager />
    </div>
  )
}
