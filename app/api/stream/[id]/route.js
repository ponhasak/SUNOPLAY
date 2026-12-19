import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import { AUDIO_TYPES, decodeId, safeResolve } from '@/lib/library';
export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  const { id } = await params;
  let abs;
  try { abs = safeResolve(decodeId(id)); } catch { return new Response('Bad id', { status: 400 }); }
  const type = AUDIO_TYPES[path.extname(abs).toLowerCase()];
  if (!type) return new Response('Not audio', { status: 400 });
  let stat;
  try { stat = fs.statSync(abs); } catch { return new Response('Not found', { status: 404 }); }
  const size = stat.size;
  const range = req.headers.get('range');
  const base = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
  if (range) {
    const m = range.match(/bytes=(\d*)-(\d*)/);
    let start = m && m[1] ? parseInt(m[1], 10) : 0;
    let end = m && m[2] ? parseInt(m[2], 10) : size - 1;
    if (m && !m[1] && m[2]) { start = size - parseInt(m[2], 10); end = size - 1; }
    if (start >= size || end >= size || start > end) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    }
    const stream = fs.createReadStream(abs, { start, end });
    return new Response(Readable.toWeb(stream), {
      status: 206,
      headers: { ...base, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) },
    });
  }
  return new Response(Readable.toWeb(fs.createReadStream(abs)), { headers: { ...base, 'Content-Length': String(size) } });
}
