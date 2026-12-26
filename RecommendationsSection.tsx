  import RecommendationCard from '@/RecommendationCard'
import type { Recommendation } from '@/lib/types'

export default function RecommendationsSection({ items }: { items: Recommendation[] }) {
  if (!items.length) return null
  return (
    <section id="recommendations" className="space-y-3">
      <h2 className="text-lg font-bold">Recommendations</h2>
      {items.map(r => <RecommendationCard key={r.id} item={r} />)}
    </section>
  )
}
