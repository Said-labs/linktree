  'use client'
import { useEffect, useState } from 'react'
import ContentManager, { opts } from '@/ContentManager'
import SkillCard from '@/SkillCard'
import { SKILL_LEVELS } from '@/lib/types'

export default function SkillManager() {
  const [version, setVersion] = useState(0)
  const [cats, setCats] = useState<[string, string][]>([])
  const [exps, setExps] = useState<[string, string][]>([])

  useEffect(() => {
    const get = (t: string) => fetch(`/api/admin/crud?table=${t}&pageSize=100`, { cache: 'no-store' })
      .then(r => r.json()).then(j => j.data?.items ?? []).catch(() => [])
    get('skill_categories').then(a => setCats(a.map((c: any) => [c.name, c.name])))
    get('experiences').then(a => setExps(a.map((x: any) => [x.id, `${x.position} · ${x.institution}`])))
  }, [version])

  return (
    <>
      <ContentManager table="skill_categories" title="Kategori Skill" titleKey="name" onChanged={() => setVersion(v => v + 1)}
        fields={[{ key: 'name', label: 'Nama', required: true }, { key: 'sort', label: 'Urutan', type: 'number' }]} />
      <ContentManager table="skills" title="Skills & Expertise" titleKey="name"
        filter={{ key: 'category', options: cats }} preview={x => <SkillCard skill={x} />}
        fields={[
          { key: 'name', label: 'Nama skill', required: true },
          { key: 'category', label: 'Kategori', type: 'select', options: cats, required: true },
          { key: 'level', label: 'Level', type: 'select', options: opts(SKILL_LEVELS) },
          { key: 'experience_label', label: 'Durasi pengalaman' },
          { key: 'description', label: 'Deskripsi', type: 'textarea' },
          { key: 'evidence_url', label: 'URL proyek / bukti' },
          { key: 'experience_id', label: 'Pengalaman terkait', type: 'select', options: exps },
          { key: 'sort', label: 'Urutan', type: 'number' },
          { key: 'published', label: 'Publikasikan', type: 'checkbox' },
        ]} />
    </>
  )
}
