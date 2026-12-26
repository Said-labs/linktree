'use client'
import ContentManager, { Field, opts } from '@/ContentManager'
import ActivityCard from '@/ActivityCard'
import { ACTIVITY_TYPES, Profile } from '@/lib/types'

const fields: Field[] = [
  { key: 'type', label: 'Jenis', type: 'select', options: opts(ACTIVITY_TYPES), required: true },
  { key: 'title', label: 'Judul', required: true },
  { key: 'description', label: 'Deskripsi', type: 'textarea' },
  { key: 'activity_date', label: 'Tanggal aktivitas', type: 'datetime-local' },
  { key: 'media_url', label: 'Gambar', type: 'image' },
  { key: 'external_url', label: 'URL eksternal' },
  { key: 'sort', label: 'Urutan', type: 'number' },
  { key: 'published', label: 'Publikasikan', type: 'checkbox' },
]

export default function ActivityManager({ profile }: { profile: Profile }) {
  return <ContentManager table="activities" title="Professional Activity" titleKey="title" fields={fields}
    filter={{ key: 'type', options: opts(ACTIVITY_TYPES) }}
    preview={x => <ActivityCard item={x} profile={profile} />} />
}
