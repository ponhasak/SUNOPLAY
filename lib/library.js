import fs from 'fs/promises';
import fss from 'fs';
import path from 'path';
import { parseFile, selectCover } from 'music-metadata';

export const MUSIC_DIR = path.resolve(process.env.MUSIC_DIR || path.join(process.cwd(), 'music'));

export const AUDIO_TYPES = {
  '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.flac': 'audio/flac',
  '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.oga': 'audio/ogg', '.opus': 'audio/ogg', '.webm': 'audio/webm',
};
const COVER_NAMES = ['cover', 'folder', 'front', 'artwork'];
const IMG_EXT = ['.jpg', '.jpeg', '.png', '.webp'];
export const IMG_TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
export const SINGLES_ID = '_singles';

const store = (globalThis.__sunoplay ||= { meta: new Map(), lib: null, libAt: 0, pending: null });

// When each song was first added. Saved on your PC in music/added.json and pushed to
// GitHub with the songs, because on Vercel every file looks like it was made at deploy time.
const ADDED_FILE = path.join(MUSIC_DIR, 'added.json');
async function loadAdded() {
  try { return JSON.parse(await fs.readFile(ADDED_FILE, 'utf8')) || {}; } catch { return {}; }
}
async function saveAdded(map) {
  try { await fs.writeFile(ADDED_FILE, JSON.stringify(map, null, 1) + '\n', 'utf8'); } catch { /* read-only (Vercel) */ }
}

export const encodeId = (s) => Buffer.from(s, 'utf8').toString('base64url');
export const decodeId = (s) => Buffer.from(s, 'base64url').toString('utf8');

export function safeResolve(rel) {
  const p = path.resolve(MUSIC_DIR, rel);
  if (p !== MUSIC_DIR && !p.startsWith(MUSIC_DIR + path.sep)) throw new Error('Invalid path');
  return p;
}

function guessFromName(file) {
  const base = path.basename(file, path.extname(file)).replace(/_/g, ' ').trim();
  const m = base.match(/^(.+?)\s+-\s+(.+)$/);
  if (m) return { artist: m[1].trim(), title: m[2].trim() };
  return { artist: '', title: base };
}

async function readMeta(abs, stat) {
  const key = abs;
  const sig = `${stat.mtimeMs}:${stat.size}`;
  const hit = store.meta.get(key);
  if (hit && hit.sig === sig) return hit.data;
  const guess = guessFromName(abs);
  let data = { title: guess.title, artist: guess.artist, album: '', year: null, duration: 0, hasCover: false, genre: '' };
  try {
    const mm = await parseFile(abs, { duration: true });
    const c = mm.common || {};
    data = {
      title: c.title || guess.title,
      artist: c.artist || (c.artists && c.artists[0]) || guess.artist,
      album: c.album || '',
      year: c.year || null,
      genre: (c.genre && c.genre[0]) || '',
      duration: mm.format?.duration || 0,
      hasCover: !!(c.picture && c.picture.length),
    };
  } catch { /* unreadable tags: keep filename guess */ }
  store.meta.set(key, { sig, data });
  return data;
}

async function mapLimit(items, n, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k]); }
  }));
  return out;
}

const baseOf = (n) => path.basename(n, path.extname(n)).toLowerCase();
const isImage = (n) => IMG_EXT.includes(path.extname(n).toLowerCase()) && !n.startsWith('.');
// An image with the same name as the song (song.wav + song.jpg) is that song's cover.
function sidecarImage(audioName, names) {
  const b = baseOf(audioName);
  const imgs = names.filter((n) => isImage(n) && baseOf(n) === b);
  return imgs.sort((x, y) => IMG_EXT.indexOf(path.extname(x).toLowerCase()) - IMG_EXT.indexOf(path.extname(y).toLowerCase()))[0] || null;
}

async function findCoverFile(dirAbs, names) {
  const imgs = names.filter(isImage);
  const named = imgs.find((n) => COVER_NAMES.includes(baseOf(n)));
  if (named) return named;
  // Otherwise any image in the folder that isn't a song's own cover.
  const songBases = new Set(names.filter((n) => AUDIO_TYPES[path.extname(n).toLowerCase()]).map(baseOf));
  return imgs.filter((n) => !songBases.has(baseOf(n))).sort()[0] || null;
}

async function scanFolder(relFolder, playlistId, added) {
  const dirAbs = safeResolve(relFolder);
  const entries = await fs.readdir(dirAbs, { withFileTypes: true });
  const names = entries.filter((e) => e.isFile()).map((e) => e.name);
  const audio = names.filter((n) => AUDIO_TYPES[path.extname(n).toLowerCase()] && !n.startsWith('.'));
  const tracks = (await mapLimit(audio, 6, async (name) => {
    const rel = relFolder ? path.join(relFolder, name) : name;
    const abs = safeResolve(rel);
    let stat;
    try { stat = await fs.stat(abs); } catch { return null; }
    const meta = await readMeta(abs, stat);
    const side = sidecarImage(name, names);
    let coverV = meta.hasCover ? Math.round(stat.mtimeMs) : 0;
    if (side) { try { coverV = Math.round((await fs.stat(path.join(dirAbs, side))).mtimeMs); } catch {} }
    return {
      id: encodeId(rel.split(path.sep).join('/')),
      playlistId,
      file: name,
      ...meta,
      hasCover: meta.hasCover || !!side,
      coverV,
      size: stat.size,
      addedAt: (() => {
        const key = rel.split(path.sep).join('/');
        if (!added.map[key]) { added.map[key] = Math.round(Math.max(stat.birthtimeMs || 0, stat.mtimeMs)); added.dirty = true; }
        return added.map[key];
      })(),
    };
  })).filter(Boolean);
  const dirStat = await fs.stat(dirAbs);
  return { coverFile: await findCoverFile(dirAbs, names), tracks, mtime: Math.round(dirStat.mtimeMs) };
}

async function buildLibrary() {
  await fs.mkdir(MUSIC_DIR, { recursive: true });
  const entries = await fs.readdir(MUSIC_DIR, { withFileTypes: true });
  const folders = entries.filter((e) => e.isDirectory() && !e.name.startsWith('.')).map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true }));
  const playlists = [];
  const tracks = [];
  const added = { map: await loadAdded(), dirty: false };
  for (const folder of folders) {
    const id = encodeId(folder);
    try {
      const r = await scanFolder(folder, id, added);
      r.tracks.sort((a, b) => a.file.localeCompare(b.file, undefined, { numeric: true }));
      playlists.push({ id, name: folder, path: path.join(MUSIC_DIR, folder), hasCoverFile: !!r.coverFile,
        coverTrackId: (r.tracks.find((t) => t.hasCover) || {}).id || null, trackIds: r.tracks.map((t) => t.id), mtime: r.mtime });
      tracks.push(...r.tracks);
    } catch { /* skip unreadable folder */ }
  }
  const root = await scanFolder('', SINGLES_ID, added);
  if (root.tracks.length) {
    playlists.push({ id: SINGLES_ID, name: 'Singles', path: MUSIC_DIR, hasCoverFile: !!root.coverFile,
      coverTrackId: (root.tracks.find((t) => t.hasCover) || {}).id || null, trackIds: root.tracks.map((t) => t.id), mtime: root.mtime });
    tracks.push(...root.tracks);
  }
  // drop cache entries for files that no longer exist
  const live = new Set(tracks.map((t) => safeResolve(decodeId(t.id))));
  for (const k of store.meta.keys()) if (!live.has(k)) store.meta.delete(k);
  if (added.dirty) await saveAdded(added.map);
  return { root: MUSIC_DIR, scannedAt: Date.now(), playlists, tracks };
}

export async function getLibrary({ force = false } = {}) {
  if (!force && store.lib && Date.now() - store.libAt < 10000) return store.lib;
  if (store.pending) return store.pending;
  store.pending = buildLibrary().then((lib) => { store.lib = lib; store.libAt = Date.now(); return lib; })
    .finally(() => { store.pending = null; });
  return store.pending;
}

export function playlistFolder(id) {
  if (id === SINGLES_ID) return '';
  const name = decodeId(id);
  if (!name || name.includes('/') || name.includes('\\') || name.startsWith('.')) throw new Error('Invalid playlist');
  return name;
}

export async function playlistCoverFile(id) {
  const folder = playlistFolder(id);
  const dirAbs = safeResolve(folder);
  const names = await fs.readdir(dirAbs);
  const f = await findCoverFile(dirAbs, names);
  return f ? path.join(dirAbs, f) : null;
}

export async function trackPicture(trackId) {
  const abs = safeResolve(decodeId(trackId));
  const dir = path.dirname(abs);
  try {
    const side = sidecarImage(path.basename(abs), await fs.readdir(dir));
    if (side) {
      const ext = path.extname(side).toLowerCase();
      return { data: await fs.readFile(path.join(dir, side)), format: IMG_TYPES[ext] || 'image/jpeg' };
    }
  } catch { /* fall back to embedded art */ }
  const mm = await parseFile(abs, { duration: false });
  const pic = selectCover(mm.common.picture);
  return pic ? cleanPicture(pic) : null;
}

// Some files (e.g. newer Suno downloads) have a badly written cover tag: the
// description "Cover\0" ends up in front of the image bytes, so browsers can't
// decode it. Skip ahead to where the real image starts.
const MAGIC = [
  { sig: [0xff, 0xd8, 0xff], type: 'image/jpeg' },
  { sig: [0x89, 0x50, 0x4e, 0x47], type: 'image/png' },
  { sig: [0x47, 0x49, 0x46, 0x38], type: 'image/gif' },
  { sig: [0x52, 0x49, 0x46, 0x46], type: 'image/webp' },
];
function cleanPicture(pic) {
  const buf = Buffer.from(pic.data);
  const limit = Math.min(buf.length, 512);
  for (let i = 0; i < limit; i++) {
    for (const m of MAGIC) {
      if (m.sig.every((b, k) => buf[i + k] === b)) {
        return { ...pic, data: i ? buf.subarray(i) : buf, format: m.type };
      }
    }
  }
  return { ...pic, data: buf };
}

export const COVERS_DIR = path.join(process.cwd(), 'public', 'covers');
export async function listCovers() {
  try {
    return (await fs.readdir(COVERS_DIR)).filter(isImage).sort();
  } catch { return []; }
}

export function existsSync(p) { try { return fss.existsSync(p); } catch { return false; } }
