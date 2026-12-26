'use client'
import Logo from '@/components/Logo'
import { track } from '@/lib/track'
import { safeUrl } from '@/lib/url'
import type { LinkItem } from '@/lib/types'

export default function FeaturedSection({ links }: { links: LinkItem[] }) {
  if (!links.length) return null
  return (
    <section id="featured">
      <h2 className="mb-3 text-lg font-bold">Featured</h2>
      <div className="grid gap-3">
        {links.map(l => (
          <a key={l.id} href={safeUrl(l.url)} target="_blank" rel="noopener noreferrer"
            onClick={() => track('click', l.id)} className="card block p-4">
            <Logo url={l.url} custom={l.icon_url} size="2.6rem" />
            <p className="mt-2 font-bold">{l.title}</p>
            {l.description && <p className="muted text-sm">{l.description}</p>}
          </a>
        ))}
      </div>
    </section>
  )
}
