  'use client'
import { useState } from 'react'
import ActivityCard from '@/ActivityCard'
import type { Activity, Profile } from '@/lib/types'

export default function ActivityFeed({ items, profile }: { items: Activity[]; profile: Profile }) {
  const [count, setCount] = useState(3)
  if (!items.length) return null
  return (
    <section id="activity" className="space-y-3">
      <h2 className="text-lg font-bold">Professional Activity</h2>
      {items.slice(0, count).map(a => <ActivityCard key={a.id} item={a} profile={profile} />)}
      {count < items.length && <button type="button" className="pill" onClick={() => setCount(count + 3)}>Load More</button>}
    </section>
  )
}
