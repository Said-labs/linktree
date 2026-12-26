  import JourneyCard from '@/JourneyCard'
import type { Experience, ExperienceType } from '@/lib/types'

const GROUPS: [ExperienceType, string][] = [
  ['work', 'Pengalaman Kerja'], ['internship', 'Magang'], ['education', 'Pendidikan'],
  ['organization', 'Organisasi'], ['volunteering', 'Kerelawanan'],
]

export default function ProfessionalJourney({ items }: { items: Experience[] }) {
  if (!items.length) return null
  return (
    <section id="journey">
      <h2 className="mb-3 text-lg font-bold">Professional Journey</h2>
      {GROUPS.map(([type, label]) => {
        const rows = items.filter(x => x.type === type)
        if (!rows.length) return null
        return (
          <div key={type}>
            <h3 className="muted mb-2 font-semibold">{label}</h3>
            <ul className="ml-2">{rows.map(x => <JourneyCard key={x.id} item={x} />)}</ul>
          </div>
        )
      })}
    </section>
  )
}
