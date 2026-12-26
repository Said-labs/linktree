'use client'
import ContentManager, { Field, opts } from '@/ContentManager'
import PublicationCard from '@/PublicationCard'
import { PUBLICATION_TYPES } from '@/lib/types'

const fields: Field[] = [
  { key: 'type', label: 'Jenis', type: 'select', options: opts(PUBLICATION_TYPES), required: true },
  { key: 'title', label: 'Judul', required: true },
  { key: 'publisher', label: 'Penerbit / penyelenggara' },
  { key: 'description', label: 'Deskripsi', type: 'textarea' },
  { key: 'published_date', label: 'Tanggal', type: 'date' },
  { key: 'cover_url', label: 'Cover', type: 'image' },
  { key: 'external_url', label: 'URL publikasi / bukti' },
  { key: 'authors', label: 'Penulis (satu per baris)', type: 'list' },
  { key: 'category', label: 'Kategori' },
  { key: 'sort', label: 'Urutan', type: 'number' },
  { key: 'featured', label: 'Unggulan', type: 'checkbox' },
  { key: 'published', label: 'Publikasikan', type: 'checkbox' },
]

export default function PublicationManager() {
  return <ContentManager table="publications" title="Publications & Achievements" titleKey="title" fields={fields}
    filter={{ key: 'type', options: opts(PUBLICATION_TYPES) }}
    preview={x => <PublicationCard item={{ ...x, authors: x.authors ?? [] }} />} />
}
