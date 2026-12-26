import { supabasePublic as db } from '@/lib/supabase'
import LinkTree from '@/components/LinkTree'
import AboutSection from '@/AboutSection'
import FeaturedSection from '@/FeaturedSection'
import ProfessionalJourney from '@/ProfessionalJourney'
import SkillsSection from '@/SkillsSection'
import ActivityFeed from '@/ActivityFeed'
import PublicationsSection from '@/PublicationsSection'
import RecommendationsSection from '@/RecommendationsSection'
import type { LinkItem } from '@/lib/types'

export const revalidate = 30

const FEATURED = /pesan|secret|portofolio|portfolio|sertifikat|certificate/i

export default async function Home() {
  const [p, c, l, s, ex, sk, sc, ac, pu, re] = await Promise.all([
    db.from('profile').select('*').eq('id', 1).single(),
    db.from('categories').select('*').order('sort'),
    db.from('links').select('*').eq('active', true).order('sort'),
    db.from('socials').select('*').order('sort'),
    db.from('experiences').select('*').eq('published', true).order('sort').order('start_date', { ascending: false }),
    db.from('skills').select('*').eq('published', true).order('sort'),
    db.from('skill_categories').select('*').order('sort'),
    db.from('activities').select('*').eq('published', true).order('sort').order('activity_date', { ascending: false, nullsFirst: false }).limit(30),
    db.from('publications').select('*').eq('published', true).order('sort').order('published_date', { ascending: false, nullsFirst: false }),
    db.from('recommendations').select('*').eq('status', 'approved').eq('published', true).order('sort'),
  ])
  if (!p.data) return <p className="p-6 text-center">Profil belum diisi di Supabase.</p>

  const links: LinkItem[] = l.data ?? []
  const featured = links.filter(x => x.featured || FEATURED.test(x.title))
  const nav = [
    ['about', 'About', !!p.data.about], ['featured', 'Featured', featured.length],
    ['journey', 'Journey', ex.data?.length], ['skills', 'Skills', sk.data?.length],
    ['activity', 'Activity', ac.data?.length], ['publications', 'Karya', pu.data?.length],
    ['recommendations', 'Testimoni', re.data?.length],
  ] as const

  return (
    <LinkTree profile={p.data} categories={c.data ?? []} socials={s.data ?? []}
      links={links.filter(x => !featured.includes(x))}>
      <div className="mt-6 w-full space-y-8">
        <nav aria-label="Bagian profil" className="no-scrollbar flex gap-2 overflow-x-auto">
          {nav.filter(n => n[2]).map(([id, label]) => <a key={id} href={`#${id}`} className="pill">{label}</a>)}
          <a href="#contact" className="pill">Contact</a>
        </nav>
        <AboutSection about={p.data.about} />
        <FeaturedSection links={featured} />
        <ProfessionalJourney items={ex.data ?? []} />
        <SkillsSection skills={sk.data ?? []} categories={sc.data ?? []} />
        <ActivityFeed items={ac.data ?? []} profile={p.data} />
        <PublicationsSection items={pu.data ?? []} />
        <RecommendationsSection items={re.data ?? []} />
      </div>
    </LinkTree>
  )
}
