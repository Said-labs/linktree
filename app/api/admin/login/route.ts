import { NextRequest, NextResponse } from 'next/server'
import { checkPassword, makeToken } from '@/lib/auth'

const WINDOW = 15 * 60_000
const MAX_FAILS = 5
// disimpan di memori per instance server
const fails = new Map<string, { count: number; reset: number }>()

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
  const now = Date.now()
  if (fails.size > 1000) fails.forEach((v, k) => { if (v.reset < now) fails.delete(k) })
  const old = fails.get(ip)
  const entry = old && old.reset > now ? old : { count: 0, reset: now + WINDOW }
  if (entry.count >= MAX_FAILS)
    return NextResponse.json({ error: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' }, { status: 429 })

  const body = await req.json().catch(() => null)
  const password = body?.password
  if (typeof password !== 'string' || !checkPassword(password)) {
    fails.set(ip, { ...entry, count: entry.count + 1 })
    await new Promise(r => setTimeout(r, 800))
    return NextResponse.json({ error: 'Password salah' }, { status: 401 })
  }

  fails.delete(ip)
  const res = NextResponse.json({ ok: true })
  res.cookies.set('admin_session', makeToken(), {
    httpOnly: true, sameSite: 'strict', path: '/', maxAge: 7 * 86400,
    secure: process.env.NODE_ENV === 'production',
  })
  return res
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true })
  res.cookies.delete('admin_session')
  return res
}
