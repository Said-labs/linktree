  // Validasi dan helper format untuk konten profesional (tanpa dependensi tambahan).
import {
  ACTIVITY_TYPES, EXPERIENCE_TYPES, PUBLICATION_TYPES, RECOMMENDATION_STATUSES, SKILL_LEVELS, WORK_TYPES,
} from '@/lib/types'
import type { ContentTable, CreateInput } from '@/lib/types'

type Rule =
  | { kind: 'text'; max: number; required?: boolean }
  | { kind: 'enum'; values: readonly string[]; required?: boolean; fallback?: string }
  | { kind: 'link' | 'image' | 'date' | 'datetime' | 'uuid' }
  | { kind: 'requiredDate' | 'int' | 'list' }
  | { kind: 'bool'; fallback: boolean }

const text = (max: number, required = false): Rule => ({ kind: 'text', max, required })
const choice = (values: readonly string[], required = false, fallback?: string): Rule =>
  ({ kind: 'enum', values, required, fallback })
const flag = (fallback: boolean): Rule => ({ kind: 'bool', fallback })
const link: Rule = { kind: 'link' }
const image: Rule = { kind: 'image' }
const date: Rule = { kind: 'date' }
const int: Rule = { kind: 'int' }
const list: Rule = { kind: 'list' }

const RULES: { [K in ContentTable]: Record<keyof CreateInput<K>, Rule> } = {
  experiences: {
    type: choice(EXPERIENCE_TYPES, true), institution: text(150, true), position: text(150, true),
    location: text(120), work_type: choice(WORK_TYPES), description: text(2000),
    responsibilities: list, achievements: list, logo_url: image, website_url: link,
    start_date: { kind: 'requiredDate' }, end_date: date,
    is_current: flag(false), published: flag(true), sort: int,
  },
  skill_categories: { name: text(60, true), sort: int },
  skills: {
    name: text(80, true), category: text(60, true), description: text(1000), level: choice(SKILL_LEVELS),
    experience_label: text(60), evidence_url: link, experience_id: { kind: 'uuid' },
    sort: int, published: flag(true),
  },
  recommendations: {
    author_name: text(100, true), author_position: text(120), author_company: text(120),
    author_avatar_url: image, author_profile_url: link, relationship: text(120),
    content: text(3000, true), given_at: date,
    status: choice(RECOMMENDATION_STATUSES, false, 'pending'), published: flag(false), sort: int,
  },
  activities: {
    type: choice(ACTIVITY_TYPES, true), title: text(160, true), description: text(4000),
    media_url: image, external_url: link, activity_date: { kind: 'datetime' },
    published: flag(false), sort: int,
  },
  publications: {
    type: choice(PUBLICATION_TYPES, true), title: text(200, true), publisher: text(150),
    description: text(2000), published_date: date, cover_url: image, external_url: link,
    authors: list, category: text(60), featured: flag(false), published: flag(true), sort: int,
  },
}

export const CONTENT_TABLES = Object.keys(RULES) as ContentTable[]
export const isContentTable = (t: unknown): t is ContentTable =>
  typeof t === 'string' && (CONTENT_TABLES as string[]).includes(t)

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Tautan eksternal: hanya http/https, tanpa username atau password di URL. */
export function isWebUrl(u: string) {
  if (!/^https?:\/\//i.test(u)) return false
  try {
    const url = new URL(u)
    return !!url.hostname && !url.username && !url.password
  } catch {
    return false
  }
}

/** Gambar: URL web atau path lokal seperti /avatar.svg */
export const isImageUrl = (u: string) => /^\/(?![\/\\])[^\s\\]*$/.test(u) || isWebUrl(u)

export function isDateOnly(s: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false
  const d = new Date(`${s}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s)
}

type Parsed = { value: unknown } | { error: string }

function parse(rule: Rule, raw: unknown): Parsed {
  if (rule.kind === 'bool') {
    if (raw === undefined) return { value: rule.fallback }
    return typeof raw === 'boolean' ? { value: raw } : { error: 'harus true atau false' }
  }
  if (rule.kind === 'int') {
    if (raw === undefined) return { value: 0 }
    return typeof raw === 'number' && Number.isInteger(raw) && Math.abs(raw) <= 100000
      ? { value: raw } : { error: 'harus bilangan bulat' }
  }
  if (rule.kind === 'list') {
    if (raw === undefined || raw === null) return { value: [] }
    if (!Array.isArray(raw) || raw.some(x => typeof x !== 'string')) return { error: 'harus daftar teks' }
    const items = (raw as string[]).map(x => x.trim()).filter(Boolean)
    if (items.length > 20) return { error: 'maksimal 20 butir' }
    return items.some(x => x.length > 300) ? { error: 'maksimal 300 karakter per butir' } : { value: items }
  }

  if (raw !== undefined && raw !== null && typeof raw !== 'string') return { error: 'harus berupa teks' }
  const s = typeof raw === 'string' ? raw.trim() : ''
  if (!s) {
    if (rule.kind === 'requiredDate' || ((rule.kind === 'text' || rule.kind === 'enum') && rule.required))
      return { error: 'wajib diisi' }
    return { value: rule.kind === 'enum' ? rule.fallback ?? null : null }
  }

  switch (rule.kind) {
    case 'text': return s.length <= rule.max ? { value: s } : { error: `maksimal ${rule.max} karakter` }
    case 'enum': return rule.values.includes(s) ? { value: s } : { error: 'pilihan tidak valid' }
    case 'link': return s.length <= 2048 && isWebUrl(s) ? { value: s } : { error: 'URL harus diawali http:// atau https://' }
    case 'image': return s.length <= 2048 && isImageUrl(s) ? { value: s } : { error: 'URL gambar tidak valid' }
    case 'date':
    case 'requiredDate': return isDateOnly(s) ? { value: s } : { error: 'tanggal tidak valid' }
    case 'datetime':
      return isDateOnly(s.slice(0, 10)) && !Number.isNaN(Date.parse(s))
        ? { value: new Date(s).toISOString() } : { error: 'tanggal tidak valid' }
    case 'uuid': return UUID.test(s) ? { value: s } : { error: 'ID tidak valid' }
  }
}

export type ValidationResult<K extends ContentTable> =
  | { ok: true; data: CreateInput<K> }
  | { ok: false; fields: Record<string, string> }

/**
 * Memvalidasi data LENGKAP. Untuk update: gabungkan baris lama (lewat pickEditable)
 * dengan perubahan, lalu validasi hasilnya, agar aturan antar-field tetap berlaku.
 */
export function validateContent<K extends ContentTable>(table: K, input: unknown): ValidationResult<K> {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    return { ok: false, fields: { _: 'data tidak valid' } }

  const rules = RULES[table] as Record<string, Rule>
  const src = input as Record<string, unknown>
  const data: Record<string, unknown> = {}
  const fields: Record<string, string> = {}

  for (const key of Object.keys(src))
    if (!Object.prototype.hasOwnProperty.call(rules, key)) fields[key] = 'field tidak diizinkan'

  for (const [key, rule] of Object.entries(rules)) {
    const r = parse(rule, src[key])
    if ('error' in r) fields[key] = r.error
    else data[key] = r.value
  }

  if (table === 'experiences') {
    if (data.is_current) data.end_date = null
    else if (typeof data.start_date === 'string' && typeof data.end_date === 'string' && data.end_date < data.start_date)
      fields.end_date = 'tidak boleh lebih awal dari tanggal mulai'
  }
  // hanya rekomendasi yang disetujui yang boleh dipublikasikan
  if (table === 'recommendations' && data.status !== 'approved') data.published = false

  return Object.keys(fields).length ? { ok: false, fields } : { ok: true, data: data as CreateInput<K> }
}

/** Ambil hanya kolom yang boleh diedit dari sebuah baris database. */
export function pickEditable(table: ContentTable, row: object): Record<string, unknown> {
  const allowed = Object.keys(RULES[table])
  return Object.fromEntries(Object.entries(row).filter(([k]) => allowed.includes(k)))
}

// ===== Format tampilan =====
const monthYear = new Intl.DateTimeFormat('id-ID', { month: 'short', year: 'numeric', timeZone: 'UTC' })
const fullDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })

export const formatMonth = (d: string) => monthYear.format(new Date(`${d.slice(0, 10)}T00:00:00Z`))
export const formatDate = (d: string | null) => (d ? fullDate.format(new Date(d)) : '')
export const formatPeriod = (start: string, end: string | null, current: boolean) => {
  const last = current ? 'Sekarang' : end ? formatMonth(end) : ''
  return last ? `${formatMonth(start)} – ${last}` : formatMonth(start)
}
