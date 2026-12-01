// Server-only helpers for the password-protected Mediassive folder.
// The password lives in the MEDIASSIVE_PASSWORD environment variable (never in the repo).
import crypto from 'node:crypto';

export const COOKIE = 'ms_access';
const MAX_AGE = 60 * 60 * 12; // 12 hours

const secret = () => `ms:${process.env.MEDIASSIVE_SECRET || process.env.MEDIASSIVE_PASSWORD || ''}`;
const sign = (v) => crypto.createHmac('sha256', secret()).update(v).digest('hex');

export const isConfigured = () => !!process.env.MEDIASSIVE_PASSWORD;

export function checkPassword(input) {
  const real = process.env.MEDIASSIVE_PASSWORD;
  if (!real || typeof input !== 'string') return false;
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(real).digest();
  return crypto.timingSafeEqual(a, b);
}

export function makeToken() {
  const exp = String(Date.now() + MAX_AGE * 1000);
  return `${exp}.${sign(exp)}`;
}

export function hasAccess(request) {
  if (!isConfigured()) return false;
  const m = (request.headers.get('cookie') || '').match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, sig] = decodeURIComponent(m[1]).split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = sign(exp);
  return sig.length === good.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good));
}

export const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' } // session cookie: gone when the browser closes;

// simple in-memory throttle per IP (best effort on serverless)
const tries = new Map();
export function throttled(ip) {
  const now = Date.now();
  const t = (tries.get(ip) || []).filter((x) => now - x < 10 * 60 * 1000);
  tries.set(ip, t);
  return t.length >= 8;
}
export function recordFailure(ip) { tries.set(ip, [...(tries.get(ip) || []), Date.now()]); }
