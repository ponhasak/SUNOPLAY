// Anonymous, server-side play counts that power the charts on Explore.
// No personal data is stored: only "song X was played N times on day D".
import fs from 'fs';
import path from 'path';
import os from 'os';

// Vercel can only write to the temporary folder, and it is wiped often, so charts reset there.
const DATA_DIR = path.resolve(process.env.DATA_DIR || (process.env.VERCEL ? path.join(os.tmpdir(), 'sunoplay-data') : path.join(process.cwd(), 'data')));
const FILE = path.join(DATA_DIR, 'stats.json');
const KEEP_DAYS = 120;

const g = (globalThis.__sunoplayStats ||= { data: null, timer: null, seen: new Map() });

function load() {
  if (g.data) return g.data;
  try { g.data = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { g.data = { tracks: {} }; }
  if (!g.data.tracks) g.data.tracks = {};
  return g.data;
}
function saveSoon() {
  if (g.timer) return;
  g.timer = setTimeout(() => {
    g.timer = null;
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(FILE + '.tmp', JSON.stringify(g.data));
      fs.renameSync(FILE + '.tmp', FILE);
    } catch (e) { console.error('[sunoplay] could not save stats:', e.message); }
  }, 3000);
}
const dayKey = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);

// Ignore repeat reports of the same song from the same visitor within 2 minutes.
export function recordPlay(trackId, visitor) {
  const now = Date.now();
  const k = `${visitor}|${trackId}`;
  if (now - (g.seen.get(k) || 0) < 120000) return false;
  g.seen.set(k, now);
  if (g.seen.size > 20000) for (const [kk, t] of g.seen) if (now - t > 120000) g.seen.delete(kk);
  const d = load();
  const t = (d.tracks[trackId] ||= { total: 0, days: {} });
  t.total++;
  const day = dayKey(now);
  t.days[day] = (t.days[day] || 0) + 1;
  const cutoff = dayKey(now - KEEP_DAYS * 86400000);
  for (const dk of Object.keys(t.days)) if (dk < cutoff) delete t.days[dk];
  saveSoon();
  return true;
}

// { [trackId]: { w: last 7 days, m: last 30 days, t: all time } }
export function playCounts() {
  const d = load();
  const now = Date.now();
  const w = dayKey(now - 6 * 86400000), m = dayKey(now - 29 * 86400000);
  const out = {};
  for (const [id, t] of Object.entries(d.tracks)) {
    let wk = 0, mo = 0;
    for (const [dk, n] of Object.entries(t.days)) { if (dk >= w) wk += n; if (dk >= m) mo += n; }
    out[id] = { w: wk, m: mo, t: t.total };
  }
  return out;
}
