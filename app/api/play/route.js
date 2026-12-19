import { getLibrary } from '@/lib/library';
import { recordPlay } from '@/lib/stats';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  let body = {};
  try { body = await req.json(); } catch {}
  const id = String(body.id || '');
  const lib = await getLibrary();
  if (!lib.tracks.some((t) => t.id === id)) return Response.json({ ok: false }, { status: 404 });
  const visitor = (req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  return Response.json({ ok: recordPlay(id, visitor) });
}
