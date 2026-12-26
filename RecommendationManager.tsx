'use client'
import ContentManager, { Field, opts } from '@/ContentManager'
import RecommendationCard from '@/RecommendationCard'
import { RECOMMENDATION_STATUSES } from '@/lib/types'

const fields: Field[] = [
  { key: 'author_name', label: 'Nama', required: true },
  { key: 'author_position', label: 'Jabatan' },
  { key: 'author_company', label: 'Institusi' },
  { key: 'relationship', label: 'Hubungan profesional' },
  { key: 'content', label: 'Isi rekomendasi', type: 'textarea', required: true },
  { key: 'given_at', label: 'Tanggal', type: 'date' },
  { key: 'author_avatar_url', label: 'Foto', type: 'image' },
  { key: 'author_profile_url', label: 'URL profil' },
  { key: 'sort', label: 'Urutan', type: 'number' },
]

export default function RecommendationManager() {
  return <ContentManager table="recommendations" title="Recommendations" titleKey="author_name" fields={fields} moderate
    filter={{ key: 'status', options: opts(RECOMMENDATION_STATUSES) }}
    preview={x => <RecommendationCard item={{ ...x, content: x.content ?? '' }} />} />
}
