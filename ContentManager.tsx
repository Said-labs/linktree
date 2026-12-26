'use client'
import { FormEvent, ReactNode, useCallback, useEffect, useState } from 'react'
import ImageInput from '@/ImageInput'
import type { ContentTable } from '@/lib/types'

export type Field = {
  key: string; label: string; required?: boolean; options?: [string, string][]
  type?: 'textarea' | 'list' | 'date' | 'datetime-local' | 'checkbox' | 'select' | 'number' | 'image'
}
export const opts = (a: readonly string[]) => a.map(x => [x, x] as [string, string])

type Props = {
  table: ContentTable; title: string; fields: Field[]; titleKey: string
  filter?: { key: string; options: [string, string][] }
  preview?: (row: any) => ReactNode; moderate?: boolean; onChanged?: () => void
}

const toLocal = (iso: string) => new Date(Date.parse(iso) - new Date(iso).getTimezoneOffset() * 6e4).toISOString().slice(0, 16)

export default function ContentManager({ table, title, fields, titleKey, filter, preview, moderate, onChanged }: Props) {
  const [items, setItems] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [fv, setFv] = useState('')
  const [order, setOrder] = useState('sort')
  const [form, setForm] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const p = new URLSearchParams({ table, page: String(page), q, order })
    if (filter && fv) p.set(filter.key, fv)
    try {
      const r = await fetch(`/api/admin/crud?${p}`, { cache: 'no-store' })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      setItems(j.data.items); setTotal(j.data.total)
      if (!j.data.items.length && page > 1) setPage(page - 1)
    } catch (e: any) { setMsg({ ok: false, text: e.message || 'Gagal memuat' }) }
    setLoading(false)
  }, [table, page, q, order, fv, filter?.key])

  useEffect(() => { load() }, [load])

  const send = async (action: string, id?: string, data?: object) => {
    setBusy(true); setMsg(null)
    try {
      const r = await fetch('/api/admin/crud', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ table, action, id, data }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      setMsg({ ok: true, text: 'Berhasil ✓' }); await load(); onChanged?.()
      return true
    } catch (e: any) { setMsg({ ok: false, text: e.message || 'Gagal' }); return false }
    finally { setBusy(false) }
  }

  const payload = () => Object.fromEntries(fields.map(f => {
    const v = form[f.key]
    if (f.type === 'checkbox') return [f.key, !!v]
    if (f.type === 'number') return [f.key, Number(v) || 0]
    if (f.type === 'list') return [f.key, String(v ?? '').split('\n').map(s => s.trim()).filter(Boolean)]
    if (f.type === 'datetime-local') return [f.key, v ? new Date(v).toISOString() : null]
    return [f.key, v || null]
  }))

  const edit = (row?: any) => {
    setMsg(null)
    setForm(Object.fromEntries([['id', row?.id], ...fields.map(f => {
      const v = row?.[f.key]
      if (f.type === 'checkbox') return [f.key, !!v]
      if (f.type === 'list') return [f.key, (v ?? []).join('\n')]
      if (f.type === 'datetime-local') return [f.key, v ? toLocal(v) : '']
      return [f.key, v ?? '']
    })]))
  }

  const set = (key: string, value: unknown) => setForm((s: any) => (s ? { ...s, [key]: value } : s))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    // form hanya ditutup jika berhasil, jadi input tidak hilang
    if (await send(form.id ? 'update' : 'insert', form.id, payload())) setForm(null)
  }

  const control = (f: Field) => {
    const common = {
      required: f.required, className: 'field mt-1', value: form[f.key] ?? '',
      onChange: (e: { target: { value: string } }) => set(f.key, e.target.value),
    }
    if (f.type === 'checkbox') return <input type="checkbox" className="ml-2" checked={!!form[f.key]} onChange={e => set(f.key, e.target.checked)} />
    if (f.type === 'image') return <ImageInput value={form[f.key] ?? ''} onChange={url => set(f.key, url)} />
    if (f.type === 'textarea' || f.type === 'list') return <textarea rows={3} {...common} />
    if (f.type === 'select') return (
      <select {...common}><option value="">— pilih —</option>{f.options?.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    )
    return <input type={f.type ?? 'text'} {...common} />
  }

  return (
    <section className="card space-y-3 p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-bold">{title}</h2>
        <button type="button" className="btn" onClick={() => edit()}>+ Tambah</button>
      </div>
      {msg && <p role="status" className={`text-sm ${msg.ok ? 'text-emerald-600' : 'text-red-600'}`}>{msg.text}</p>}

      {form && (
        <form key={form.id ?? 'baru'} onSubmit={submit} className="grid gap-2 sm:grid-cols-2">
          {fields.map(f => f.type === 'image'
            ? <div key={f.key} className="muted text-[0.75rem]">{f.label}{control(f)}</div>
            : <label key={f.key} className="muted text-[0.75rem]">{f.label}{control(f)}</label>)}
          {preview && <div className="sm:col-span-2"><p className="muted mb-1 text-xs">Preview</p>{preview({ id: 'preview', ...payload() })}</div>}
          <div className="flex gap-2 sm:col-span-2">
            <button className="btn" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
            <button type="button" className="pill" onClick={() => setForm(null)}>Batal</button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        <input aria-label="Cari" placeholder="Cari…" value={q} onChange={e => { setQ(e.target.value); setPage(1) }} className="field !w-48" />
        {filter && (
          <select aria-label="Filter" value={fv} onChange={e => { setFv(e.target.value); setPage(1) }} className="field !w-40">
            <option value="">Semua</option>{filter.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        )}
        <select aria-label="Urutkan" value={order} onChange={e => setOrder(e.target.value)} className="field !w-40">
          <option value="sort">Urutan manual</option><option value="name">Nama</option><option value="created_at">Terbaru</option>
        </select>
      </div>

      {loading ? <p className="muted text-sm">Memuat…</p> : !items.length ? <p className="muted text-sm">Belum ada data.</p> : (
        <ul className="divide-y divide-black/10">
          {items.map(x => (
            <li key={x.id} className="flex flex-wrap items-center gap-2 py-2">
              <span className="min-w-0 flex-1 truncate font-semibold">{x[titleKey]}
                <span className="muted text-xs">{moderate ? ` (${x.status})` : ''}{x.published === false ? ' (draft)' : ''}</span>
              </span>
              {moderate && x.status !== 'approved' && <button type="button" disabled={busy} className="pill" onClick={() => send('moderate', x.id, { decision: 'approve' })}>Setujui</button>}
              {moderate && x.status !== 'rejected' && <button type="button" disabled={busy} className="pill" onClick={() => send('moderate', x.id, { decision: 'reject' })}>Tolak</button>}
              {'published' in x && (!moderate || x.status === 'approved') && (
                <button type="button" disabled={busy} className="pill" onClick={() => send('update', x.id, { published: !x.published })}>{x.published ? 'Sembunyikan' : 'Publikasikan'}</button>
              )}
              <button type="button" className="pill" onClick={() => edit(x)}>Edit</button>
              <button type="button" disabled={busy} className="pill" onClick={() => confirm(`Hapus "${x[titleKey]}"?`) && send('delete', x.id)}>Hapus</button>
            </li>
          ))}
        </ul>
      )}
      {total > 20 && (
        <div className="flex items-center gap-2 text-sm">
          <button type="button" className="pill" disabled={page === 1} onClick={() => setPage(page - 1)}>←</button>
          Halaman {page} / {Math.ceil(total / 20)}
          <button type="button" className="pill" disabled={page * 20 >= total} onClick={() => setPage(page + 1)}>→</button>
        </div>
      )}
    </section>
  )
}
