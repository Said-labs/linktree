import { NextRequest, NextResponse } from 'next/server'
import { isAuthed } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import { isContentTable, pickEditable, validateContent } from '@/professional'
import { isLegacyTable, validateLegacy } from '@/legacy-validation'
import type { ContentTable } from '@/lib/types'

export const dynamic = 'force-dynamic'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const fail = (error: string, status = 400, fields?: Record<string, string>) =>
  NextResponse.json({ ok: false, error, ...(fields && { fields }) }, { status })

const invalid = (fields: Record<string, string>) =>
  fail(Object.entries(fields).map(([k, v]) => (k === '_' ? v : `${k}: ${v}`)).join(', '), 400, fields)

/** Pesan aman untuk client; detail asli hanya masuk log server. */
function dbFail(e: { code?: string; message: string }) {
  console.error('[crud]', e.code, e.message)
  if (e.code === '23505') return fail('Data dengan nama tersebut sudah ada', 409)
  if (e.code === '23503') return fail('Data masih dipakai atau relasinya tidak ditemukan', 409)
  if (e.code === '23514' || e.code === '22P02') return fail('Data tidak memenuhi aturan database')
  return fail('Gagal memproses data', 500)
}

/* ---------- Daftar data untuk admin (termasuk draft dan pending) ---------- */
const SEARCH: Record<ContentTable, string> = {
  experiences: 'institution', skill_categories: 'name', skills: 'name',
  recommendations: 'author_name', activities: 'title', publications: 'title',
}
const FILTERS: Record<ContentTable, string[]> = {
  experiences: ['type', 'published'], skill_categories: [], skills: ['category', 'level', 'published'],
  recommendations: ['status', 'published'], activities: ['type', 'published'],
  publications: ['type', 'category', 'featured', 'published'],
}

export async function GET(req: NextRequest) {
  if (!isAuthed(req)) return fail('unauthorized', 401)
  const p = req.nextUrl.searchParams
  const table = p.get('table')
  if (!isContentTable(table)) return fail('tabel tidak valid')

  const page = Math.min(Math.max(Math.trunc(Number(p.get('page'))) || 1, 1), 1000)
  const pageSize = Math.min(Math.max(Math.trunc(Number(p.get('pageSize'))) || 20, 1), 100)
  const order = p.get('order')
  const column = order === 'created_at' || order === 'name' ? (order === 'name' ? SEARCH[table] : order) : 'sort'

  let query = supabaseAdmin().from(table).select('*', { count: 'exact' })
  const q = (p.get('q') ?? '').trim().slice(0, 80)
  if (q) query = query.ilike(SEARCH[table], `%${q.replace(/[\\%_]/g, '\\$&')}%`)
  for (const key of FILTERS[table]) {
    const value = p.get(key)
    if (value) query = query.eq(key, value.slice(0, 80))
  }

  const from = (page - 1) * pageSize
  const { data, count, error } = await query
    .order(column, { ascending: column !== 'created_at' })
    .order('id')
    .range(from, from + pageSize - 1)
  if (error) return dbFail(error)
  return NextResponse.json({ ok: true, data: { items: data ?? [], total: count ?? 0, page, pageSize } })
}

/* ---------- Tulis ---------- */
export async function POST(req: NextRequest) {
  if (!isAuthed(req)) return fail('unauthorized', 401)
  if (req.headers.get('content-type')?.startsWith('multipart/form-data')) return upload(req)

  const raw = await req.text()
  if (raw.length > 64_000) return fail('Data terlalu besar', 413)
  let body: { table?: unknown; action?: unknown; id?: unknown; data?: any }
  try { body = JSON.parse(raw) ?? {} } catch { return fail('JSON tidak valid') }

  const { table, action, id, data } = body
  if (!isContentTable(table) && !isLegacyTable(table)) return fail('tabel tidak valid')
  const name = table as string
  const db = supabaseAdmin()

  if (action === 'reorder') {
    const ids: unknown = data?.ids
    if (name === 'profile' || !Array.isArray(ids) || !ids.length || ids.length > 500 ||
      !ids.every(x => typeof x === 'string' && UUID.test(x))) return fail('daftar urutan tidak valid')
    for (let i = 0; i < ids.length; i++) {
      const { error } = await db.from(name).update({ sort: i }).eq('id', ids[i])
      if (error) return dbFail(error)
    }
    return NextResponse.json({ ok: true })
  }

  if (action === 'insert') {
    if (name === 'profile') return fail('aksi tidak valid')
    let row: object
    if (isContentTable(table)) {
      // rekomendasi baru selalu masuk antrean pending
      const input = table === 'recommendations' && data && typeof data === 'object'
        ? { ...data, status: 'pending', published: false } : data
      const v = validateContent(table, input)
      if (!v.ok) return invalid(v.fields)
      row = v.data
    } else {
      const v = validateLegacy(name, data, false)
      if (!v.ok) return invalid(v.fields)
      row = v.data
    }
    const { data: created, error } = await db.from(name).insert(row).select().single()
    return error ? dbFail(error) : NextResponse.json({ ok: true, data: created })
  }

  // aksi di bawah ini butuh id
  const validId = name === 'profile' ? id === 1 : typeof id === 'string' && UUID.test(id)
  if (!validId) return fail('id tidak valid')
  const rowId = id as string | number

  if (action === 'delete') {
    if (name === 'profile') return fail('aksi tidak valid')
    const { data: gone, error } = await db.from(name).delete().eq('id', rowId).select('id')
    if (error) return dbFail(error)
    return gone?.length ? NextResponse.json({ ok: true }) : fail('Data tidak ditemukan', 404)
  }

  let patch: object
  if (action === 'moderate') {
    if (table !== 'recommendations' || !['approve', 'reject'].includes(data?.decision)) return fail('aksi tidak valid')
    const approve = data.decision === 'approve'
    patch = { status: approve ? 'approved' : 'rejected', published: approve }
  } else if (action === 'update') {
    if (isContentTable(table)) {
      if (!data || typeof data !== 'object' || Array.isArray(data) || !Object.keys(data).length)
        return fail('tidak ada perubahan')
      const current = await db.from(table).select('*').eq('id', rowId).maybeSingle()
      if (current.error) return dbFail(current.error)
      if (!current.data) return fail('Data tidak ditemukan', 404)
      // validasi gabungan data lama + perubahan
      const merged: Record<string, unknown> = { ...pickEditable(table, current.data), ...data }
      if (table === 'recommendations' && data.published === true && merged.status !== 'approved')
        return fail('Setujui rekomendasi terlebih dahulu')
      const v = validateContent(table, merged)
      if (!v.ok) return invalid(v.fields)
      patch = v.data
    } else {
      const v = validateLegacy(name, data, true)
      if (!v.ok) return invalid(v.fields)
      patch = v.data
    }
  } else return fail('aksi tidak valid')

  const { data: updated, error } = await db.from(name).update(patch).eq('id', rowId).select().maybeSingle()
  if (error) return dbFail(error)
  return updated ? NextResponse.json({ ok: true, data: updated }) : fail('Data tidak ditemukan', 404)
}

/* ---------- Upload gambar ---------- */
async function upload(req: NextRequest) {
  const file = (await req.formData().catch(() => null))?.get('file')
  if (!file || typeof file === 'string') return fail('File tidak ditemukan')
  if (file.size > 2 * 1024 * 1024) return fail('Ukuran maksimal 2 MB', 413)

  // cek isi file, bukan hanya nama atau tipe yang dikirim browser
  const bytes = new Uint8Array(await file.arrayBuffer())
  const head = Array.from(bytes.slice(0, 12), b => b.toString(16).padStart(2, '0')).join('')
  const ext = head.startsWith('ffd8ff') ? 'jpg'
    : head.startsWith('89504e470d0a1a0a') ? 'png'
    : head.startsWith('52494646') && head.slice(16) === '57454250' ? 'webp' : null
  if (!ext) return fail('Hanya JPG, PNG, atau WebP')

  const path = `${crypto.randomUUID()}.${ext}`
  const bucket = supabaseAdmin().storage.from('media')
  const { error } = await bucket.upload(path, bytes, { contentType: ext === 'jpg' ? 'image/jpeg' : `image/${ext}` })
  if (error) {
    console.error('[upload]', error.message)
    return fail('Gagal mengunggah', 500)
  }
  return NextResponse.json({ ok: true, data: { url: bucket.getPublicUrl(path).data.publicUrl } })
}
