'use client'
import ContentManager, { Field, opts } from '@/ContentManager'
import JourneyCard from '@/JourneyCard'
import { EXPERIENCE_TYPES, WORK_TYPES } from '@/lib/types'

const fields: Field[] = [
  { key: 'type', label: 'Jenis', type: 'select', options: opts(EXPERIENCE_TYPES), required: true },
  { key: 'institution', label: 'Institusi', required: true },
  { key: 'position', label: 'Jabatan / program studi', required: true },
  { key: 'location', label: 'Lokasi' },
  { key: 'work_type', label: 'Mode kerja', type: 'select', options: opts(WORK_TYPES) },
  { key: 'start_date', label: 'Mulai', type: 'date', required: true },
  { key: 'end_date', label: 'Selesai', type: 'date' },
  { key: 'is_current', label: 'Masih berlangsung', type: 'checkbox' },
  { key: 'description', label: 'Deskripsi', type: 'textarea' },
  { key: 'responsibilities', label: 'Tanggung jawab (satu per baris)', type: 'list' },
  { key: 'achievements', label: 'Pencapaian (satu per baris)', type: 'list' },
  { key: 'logo_url', label: 'Logo', type: 'image' },
  { key: 'website_url', label: 'URL institusi' },
  { key: 'sort', label: 'Urutan', type: 'number' },
  { key: 'published', label: 'Publikasikan', type: 'checkbox' },
]

export default function ExperienceManager() {
  return <ContentManager table="experiences" title="Professional Journey" titleKey="institution" fields={fields}
    filter={{ key: 'type', options: opts(EXPERIENCE_TYPES) }}
    preview={x => x.start_date ? <ul><JourneyCard item={x} /></ul> : <p className="muted text-xs">Isi tanggal mulai.</p>} />
}
