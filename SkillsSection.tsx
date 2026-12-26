  import SkillCard from '@/SkillCard'
import type { Skill, SkillCategory } from '@/lib/types'

export default function SkillsSection({ skills, categories }: { skills: Skill[]; categories: SkillCategory[] }) {
  if (!skills.length) return null
  return (
    <section id="skills">
      <h2 className="mb-3 text-lg font-bold">Skills & Expertise</h2>
      {categories.map(c => {
        const rows = skills.filter(s => s.category === c.name)
        if (!rows.length) return null
        return (
          <div key={c.id} className="mb-4">
            <h3 className="muted mb-2 font-semibold">{c.name}</h3>
            <div className="grid items-start gap-2 sm:grid-cols-2">
              {rows.map(s => <SkillCard key={s.id} skill={s} />)}
            </div>
          </div>
        )
      })}
    </section>
  )
}
