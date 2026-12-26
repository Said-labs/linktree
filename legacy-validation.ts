  // Validasi untuk tabel lama: profile, links, categories, socials.
import { isDateOnly, isImageUrl, isWebUrl } from '@/professional'
import { isSafeUrl } from '@/lib/url'

type Check = (v: unknown) => string | null // null = valid

const text = (max: number, required = false): Check => v => {
  if (v === null || v === '') return required ? 'wajib diisi' : null
  if (typeof v !== 'string') return 'harus berupa teks'
  if (required && !v.trim()) return 'wajib diisi'
  return v.length > max ? `maksimal ${max} karakter` : null
}
const format = (ok: (s: string) => boolean, message: string, required = false): Check => v => {
  if (v === null || v === '') return required ? 'wajib diisi' : null
  return typeof v === 'string' && v.length <= 2048 && ok(v.trim()) ? null : message
}
const bool: Check = v => (typeof v === 'boolean' ? null : 'harus true atau false')
const int: Check = v => (Number.isInteger(v) ? null : 'harus bilangan bulat')
const image = format(isImageUrl, 'URL gambar tidak valid')
const time = format(s => isDateOnly(s.slice(0, 10)) && !Number.isNaN(Date.parse(s)), 'tanggal tidak valid')
const href = format(isSafeUrl, 'harus diawali https://, http://, mailto: atau tel:', true)

const RULES: Record<string, Record<string, Check>> = {
  profile: {
    username: text(40, true), name: text(100, true), bio: text(500), avatar_url: image,
    phone: text(30), email: text(254), theme: text(30), status: text(80), location: text(120),
    headline: text(160), about: text(3000), cover_url: image,
    cv_url: format(isWebUrl, 'URL harus diawali http:// atau https://'),
  },
  links: {
    category_id: text(36), title: text(150, true), description: text(500), url: href, icon_url: image,
    featured: bool, active: bool, sort: int, badge: text(14), starts_at: time, ends_at: time,
  },
  categories: { name: text(60, true), emoji: text(16), sort: int },
  socials: { platform: text(30, true), url: href, sort: int },
}

const REQUIRED: Record<string, string[]> = {
  links: ['title', 'url'], categories: ['name'], socials: ['platform', 'url'],
}

export const isLegacyTable = (t: unknown): t is string =>
  typeof t === 'string' && Object.prototype.hasOwnProperty.call(RULES, t)

export function validateLegacy(table: string, input: unknown, partial: boolean) {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    return { ok: false as const, fields: { _: 'data tidak valid' } }

  const rules = RULES[table]
  const data = input as Record<string, unknown>
  const fields: Record<string, string> = {}

  for (const [key, value] of Object.entries(data)) {
    if (!Object.prototype.hasOwnProperty.call(rules, key)) fields[key] = 'field tidak diizinkan'
    else {
      const error = rules[key](value)
      if (error) fields[key] = error
    }
  }
  if (!partial)
    for (const key of REQUIRED[table] ?? []) if (!(key in data)) fields[key] = 'wajib diisi'
  if (!Object.keys(data).length) fields._ = 'tidak ada perubahan'

  return Object.keys(fields).length ? { ok: false as const, fields } : { ok: true as const, data }
}
