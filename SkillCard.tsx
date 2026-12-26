  import type { Skill, SkillLevel } from '@/lib/types'

const LEVEL: Record<SkillLevel, string> = {
  beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced', expert: 'Expert',
}

export default function SkillCard({ skill: s }: { skill: Skill }) {
  return (
    <details className="card p-3">
      <summary className="cursor-pointer">
        <span className="font-bold">{s.name}</span>
        {s.level && <span className="badge ml-2">{LEVEL[s.level]}</span>}
      </summary>
      {s.description && <p className="mt-2 text-sm">{s.description}</p>}
      {s.experience_label && <p className="muted text-sm">{s.experience_label}</p>}
      {s.level && <p className="muted text-xs">Level dinyatakan oleh pemilik profil.</p>}
      {s.evidence_url && (
        <a href={s.evidence_url} target="_blank" rel="noopener noreferrer" className="text-sm underline">Lihat proyek</a>
      )}
    </details>
  )
}
