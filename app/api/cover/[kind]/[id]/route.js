import fs from 'fs/promises';
import path from 'path';
import { IMG_TYPES, playlistCoverFile, trackPicture } from '@/lib/library';
export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  const { kind, id } = await params;
  const headers = { 'Cache-Control': 'public, max-age=300' };
  try {
    if (kind === 'p') {
      const file = await playlistCoverFile(id);
      if (!file) return new Response('No cover', { status: 404 });
      const buf = await fs.readFile(file);
      return new Response(buf, { headers: { ...headers, 'Content-Type': IMG_TYPES[path.extname(file).toLowerCase()] || 'image/jpeg' } });
    }
    if (kind === 't') {
      const pic = await trackPicture(id);
      if (!pic) return new Response('No cover', { status: 404 });
      return new Response(Buffer.from(pic.data), { headers: { ...headers, 'Content-Type': pic.format || 'image/jpeg' } });
    }
  } catch { /* fall through */ }
  return new Response('Not found', { status: 404 });
}
