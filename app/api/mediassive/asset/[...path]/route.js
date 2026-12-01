import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { NextResponse } from 'next/server';
import { hasAccess } from '@/lib/mediassive-auth';

export const dynamic = 'force-dynamic';
const TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.pdf': 'application/pdf' };
const DIR = path.join(process.cwd(), 'private', 'mediassive');

export async function GET(request, { params }) {
  if (!hasAccess(request)) return new NextResponse('Private', { status: 401, headers: { 'Cache-Control': 'private, no-store' } });
  const { path: parts = [] } = await params;
  const name = parts.join('/');
  const file = path.join(DIR, name);
  const type = TYPES[path.extname(name).toLowerCase()];
  if (!type || name.includes('..') || !file.startsWith(DIR + path.sep) || !fs.existsSync(file)) return new NextResponse('Not found', { status: 404 });
  const { size } = fs.statSync(file);
  return new Response(Readable.toWeb(fs.createReadStream(file)), {
    headers: { 'Content-Type': type, 'Content-Length': String(size), 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex', 'Content-Disposition': 'inline' },
  });
}
