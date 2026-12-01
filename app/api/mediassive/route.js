import { NextResponse } from 'next/server';
import data from '@/lib/private/mediassive.json';
import { COOKIE, checkPassword, cookieOptions, hasAccess, isConfigured, makeToken, recordFailure, throttled } from '@/lib/mediassive-auth';

export const dynamic = 'force-dynamic';
const noStore = { 'Cache-Control': 'private, no-store' };

// GET: entries if the visitor already unlocked (cookie), else 401.
export async function GET(request) {
  if (!hasAccess(request)) return NextResponse.json({ ok: false }, { status: 401, headers: noStore });
  return NextResponse.json({ ok: true, entries: data }, { headers: noStore });
}

// POST { password }: unlock.
export async function POST(request) {
  if (!isConfigured()) return NextResponse.json({ ok: false, error: 'not-configured' }, { status: 503, headers: noStore });
  const ip = (request.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  if (throttled(ip)) return NextResponse.json({ ok: false, error: 'too-many' }, { status: 429, headers: noStore });
  let body = {};
  try { body = await request.json(); } catch {}
  if (!checkPassword(body.password)) {
    recordFailure(ip);
    await new Promise((r) => setTimeout(r, 700));
    return NextResponse.json({ ok: false, error: 'wrong' }, { status: 401, headers: noStore });
  }
  const res = NextResponse.json({ ok: true, entries: data }, { headers: noStore });
  res.cookies.set(COOKIE, makeToken(), cookieOptions);
  return res;
}

// DELETE: lock again.
export async function DELETE() {
  const res = NextResponse.json({ ok: true }, { headers: noStore });
  res.cookies.set(COOKIE, '', { ...cookieOptions, maxAge: 0 });
  return res;
}
