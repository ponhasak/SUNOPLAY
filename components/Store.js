'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

const LS = 'sunoplay:';
function load(key, fallback) {
  try { const v = localStorage.getItem(LS + key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function save(key, value) { try { localStorage.setItem(LS + key, JSON.stringify(value)); } catch {} }
function usePersisted(key, initial) {
  const [v, setV] = useState(initial);
  const loaded = useRef(false);
  useEffect(() => { setV(load(key, initial)); loaded.current = true; }, [key]); // eslint-disable-line
  useEffect(() => { if (loaded.current) save(key, v); }, [key, v]);
  return [v, setV];
}

export const coverUrl = (track, playlist) => {
  if (track?.hasCover) return `/api/cover/t/${track.id}${track.coverV ? `?v=${track.coverV}` : ''}`;
  if (playlist?.hasCoverFile) return `/api/cover/p/${playlist.id}?v=${playlist.mtime}`;
  if (playlist?.coverTrackId) return `/api/cover/t/${playlist.coverTrackId}`;
  return null;
};

export function StoreProvider({ children }) {
  const [library, setLibrary] = useState({ playlists: [], tracks: [], charts: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [favorites, setFavorites] = usePersisted('favorites', []);
  const [later, setLater] = usePersisted('later', []);
  const [history, setHistory] = usePersisted('history', []);
  const [plays, setPlays] = usePersisted('plays', {});
  const [listenSec, setListenSec] = usePersisted('listenSec', 0);
  const [volume, setVolumeState] = usePersisted('volume', 0.8);
  const [shuffle, setShuffle] = usePersisted('shuffle', false);
  const [repeat, setRepeat] = usePersisted('repeat', 'off'); // off | all | one
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [toast, setToast] = useState(null);
  const audioRef = useRef(null);
  const st = useRef({});
  st.current = { queue, index, repeat, shuffle };

  const notify = useCallback((msg) => {
    setToast({ msg, k: Date.now() });
  }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2600); return () => clearTimeout(t); }, [toast]);

  const refresh = useCallback(async (force = false) => {
    try {
      const r = await fetch('/api/library' + (force ? '?force=1' : ''), { cache: 'no-store' });
      const data = await r.json();
      if (data.error) throw new Error(data.error);
      setLibrary((prev) => {
        const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        return same(prev.tracks, data.tracks) && same(prev.playlists, data.playlists) && same(prev.charts, data.charts) ? prev : data;
      });
      setError('');
    } catch (e) { setError(String(e.message || e)); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    refresh();
    const onFocus = () => refresh();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refresh]);
  // Check for newly added songs and fresh charts now and then.
  useEffect(() => {
    const iv = setInterval(() => { if (document.visibilityState === 'visible') refresh(); }, 60000);
    return () => clearInterval(iv);
  }, [refresh]);

  const trackMap = useMemo(() => new Map(library.tracks.map((t) => [t.id, t])), [library.tracks]);
  const playlistMap = useMemo(() => new Map(library.playlists.map((p) => [p.id, p])), [library.playlists]);
  const current = index >= 0 ? trackMap.get(queue[index]) : null;

  // ---- audio element ----
  useEffect(() => {
    const a = new Audio();
    a.preload = 'metadata';
    audioRef.current = a;
    return () => { a.pause(); a.src = ''; };
  }, []);
  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume; }, [volume]);

  const report = useRef({ id: null, sec: 0, sent: false });
  const pendingSec = useRef(0);
  const loadAndPlay = useCallback((id) => {
    const a = audioRef.current;
    if (!a || !id) return;
    report.current = { id, sec: 0, sent: false };
    a.src = `/api/stream/${id}`;
    a.play().catch(() => setPlaying(false));
    setHistory((h) => [{ id, at: Date.now() }, ...h].slice(0, 500));
    setPlays((p) => ({ ...p, [id]: (p[id] || 0) + 1 }));
  }, [setHistory, setPlays]);

  const playAt = useCallback((q, i) => {
    setQueue(q); setIndex(i); loadAndPlay(q[i]);
  }, [loadAndPlay]);

  const playList = useCallback((ids, start = 0, opts = {}) => {
    if (!ids?.length) return;
    let q = [...ids];
    let i = Math.max(0, Math.min(start, q.length - 1));
    if (opts.shuffle) {
      for (let k = q.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [q[k], q[j]] = [q[j], q[k]]; }
      i = 0; setShuffle(true);
    }
    playAt(q, i);
  }, [playAt, setShuffle]);

  const next = useCallback((auto = false) => {
    const { queue: q, index: i, repeat: r, shuffle: s } = st.current;
    if (!q.length) return;
    if (auto && r === 'one') { const a = audioRef.current; a.currentTime = 0; a.play(); return; }
    let n;
    if (s && q.length > 1) { do { n = Math.floor(Math.random() * q.length); } while (n === i); }
    else n = i + 1;
    if (n >= q.length) {
      if (r === 'all' || !auto) n = 0;
      else { setPlaying(false); return; }
    }
    setIndex(n); loadAndPlay(q[n]);
  }, [loadAndPlay]);

  const prev = useCallback(() => {
    const a = audioRef.current;
    const { queue: q, index: i } = st.current;
    if (!q.length) return;
    if (a && a.currentTime > 3) { a.currentTime = 0; return; }
    const n = i - 1 < 0 ? q.length - 1 : i - 1;
    setIndex(n); loadAndPlay(q[n]);
  }, [loadAndPlay]);

  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (!a.src) {
      const ids = library.tracks.map((t) => t.id);
      if (ids.length) playList(ids, 0);
      return;
    }
    if (a.paused) a.play().catch(() => {}); else a.pause();
  }, [library.tracks, playList]);

  const seek = useCallback((t) => { const a = audioRef.current; if (a && isFinite(t)) a.currentTime = t; }, []);
  const setVolume = useCallback((v) => setVolumeState(Math.max(0, Math.min(1, v))), [setVolumeState]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    let lastT = 0;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => next(true);
    const onErr = () => { if (a.src) { notify('Could not play this file, skipping…'); setTimeout(() => next(true), 800); } };
    const onTime = () => {
      const t = a.currentTime;
      if (t > lastT && t - lastT < 2) {
        const d = t - lastT;
        pendingSec.current += d; // saved every 15 s, not on every tick (avoids redrawing the app 4x a second)
        // Count a play on the public charts after 30 seconds of real listening (or half of a short song).
        const r = report.current;
        r.sec += d;
        const need = Math.min(30, (isFinite(a.duration) ? a.duration : 60) * 0.5);
        if (!r.sent && r.id && r.sec >= need) {
          r.sent = true;
          fetch('/api/play', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: r.id }), keepalive: true }).catch(() => {});
        }
      }
      lastT = t;
    };
    const flush = () => { if (pendingSec.current > 0) { const d = pendingSec.current; pendingSec.current = 0; setListenSec((s) => s + d); } };
    const iv = setInterval(flush, 15000);
    const onHide = () => { if (document.visibilityState === 'hidden') flush(); };
    a.addEventListener('pause', flush); a.addEventListener('ended', flush);
    document.addEventListener('visibilitychange', onHide);
    a.addEventListener('play', onPlay); a.addEventListener('pause', onPause);
    a.addEventListener('ended', onEnded); a.addEventListener('error', onErr);
    a.addEventListener('timeupdate', onTime);
    return () => {
      a.removeEventListener('play', onPlay); a.removeEventListener('pause', onPause);
      a.removeEventListener('ended', onEnded); a.removeEventListener('error', onErr);
      a.removeEventListener('timeupdate', onTime);
      a.removeEventListener('pause', flush); a.removeEventListener('ended', flush);
      document.removeEventListener('visibilitychange', onHide);
      clearInterval(iv); flush();
    };
  }, [next, notify, setListenSec]);

  // Media Session (lock screen / headphones controls)
  useEffect(() => {
    if (!('mediaSession' in navigator) || !current) return;
    const pl = playlistMap.get(current.playlistId);
    const art = coverUrl(current, pl);
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.title, artist: current.artist || 'Unknown artist', album: current.album || pl?.name || '',
      artwork: art ? [{ src: art, sizes: '512x512' }] : [],
    });
    navigator.mediaSession.setActionHandler('play', () => audioRef.current?.play());
    navigator.mediaSession.setActionHandler('pause', () => audioRef.current?.pause());
    navigator.mediaSession.setActionHandler('previoustrack', prev);
    navigator.mediaSession.setActionHandler('nexttrack', () => next(false));
    try { navigator.mediaSession.setActionHandler('seekto', (d) => seek(d.seekTime)); } catch {}
  }, [current, playlistMap, prev, next, seek]);

  // Keyboard: space = play/pause, shift+arrows = prev/next
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;
      if (e.code === 'Space') { e.preventDefault(); toggle(); }
      else if (e.shiftKey && e.key === 'ArrowRight') next(false);
      else if (e.shiftKey && e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle, next, prev]);

  useEffect(() => {
    document.title = current ? `${playing ? '▶ ' : ''}${current.title} · SUNOPLAY` : 'SUNOPLAY';
  }, [current, playing]);

  // If a playing track's file disappears, keep going quietly; drop missing ids from lists.
  const isFav = useCallback((id) => favorites.includes(id), [favorites]);
  const toggleFav = useCallback((id) => {
    setFavorites((f) => f.includes(id) ? f.filter((x) => x !== id) : [id, ...f]);
  }, [setFavorites]);
  const isLater = useCallback((id) => later.includes(id), [later]);
  const toggleLater = useCallback((id) => {
    const has = later.includes(id);
    setLater((l) => has ? l.filter((x) => x !== id) : [...l.filter((x) => x !== id), id]);
    notify(has ? 'Removed from Listen Later' : 'Added to Listen Later');
  }, [later, setLater, notify]);
  const addToQueue = useCallback((id, playNext = false) => {
    const { queue: q, index: i } = st.current;
    if (!q.length) { playAt([id], 0); return; }
    const nq = [...q];
    nq.splice(playNext ? i + 1 : nq.length, 0, id);
    setQueue(nq);
    notify(playNext ? 'Will play next' : 'Added to queue');
  }, [playAt, notify]);
  const removeFromQueue = useCallback((pos) => {
    const { queue: q, index: i } = st.current;
    if (pos === i) return;
    setQueue(q.filter((_, k) => k !== pos));
    if (pos < i) setIndex(i - 1);
  }, []);
  const jumpTo = useCallback((pos) => { setIndex(pos); loadAndPlay(st.current.queue[pos]); }, [loadAndPlay]);
  const clearHistory = useCallback(() => { setHistory([]); }, [setHistory]);
  const cycleRepeat = useCallback(() => setRepeat((r) => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off')), [setRepeat]);

  // Personal data lives in this browser. Export/import lets a listener move it to another device.
  const exportData = useCallback(() => {
    const data = { app: 'SUNOPLAY', version: 1, exportedAt: new Date().toISOString(), favorites, later, history, plays, listenSec };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const el = document.createElement('a');
    el.href = url; el.download = `sunoplay-my-music-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(el); el.click(); el.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [favorites, later, history, plays, listenSec]);
  const importData = useCallback(async (file) => {
    try {
      const d = JSON.parse(await file.text());
      if (d.app !== 'SUNOPLAY') throw new Error();
      const uniq = (a) => [...new Set(a)];
      if (Array.isArray(d.favorites)) setFavorites((f) => uniq([...f, ...d.favorites.map(String)]));
      if (Array.isArray(d.later)) setLater((l) => uniq([...l, ...d.later.map(String)]));
      if (Array.isArray(d.history)) setHistory((h) => [...h, ...d.history.filter((x) => x && x.id && x.at)].sort((x, y) => y.at - x.at).slice(0, 500));
      if (d.plays && typeof d.plays === 'object') setPlays((p) => { const o = { ...p }; for (const [k, v] of Object.entries(d.plays)) o[k] = (o[k] || 0) + (Number(v) || 0); return o; });
      if (Number(d.listenSec)) setListenSec((x) => x + Number(d.listenSec));
      notify('Your music was imported');
    } catch { notify('That file is not a SUNOPLAY backup'); }
  }, [setFavorites, setLater, setHistory, setPlays, setListenSec, notify]);
  const clearAll = useCallback(() => {
    setFavorites([]); setLater([]); setHistory([]); setPlays({}); setListenSec(0);
    notify('Your data on this device was cleared');
  }, [setFavorites, setLater, setHistory, setPlays, setListenSec, notify]);

  const value = {
    library, charts: library.charts || {}, loading, error, refresh, trackMap, playlistMap,
    favorites, later, history, plays, listenSec, isFav, toggleFav, isLater, toggleLater, clearHistory,
    queue, index, current, playing, volume, shuffle, repeat, audioRef,
    playList, toggle, next, prev, seek, setVolume, setShuffle, cycleRepeat, addToQueue, removeFromQueue, jumpTo,
    exportData, importData, clearAll, notify, toast,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// Subscribe to audio time without re-rendering the whole app
export function useAudioTime() {
  const { audioRef } = useStore();
  const subscribe = useCallback((cb) => {
    const a = audioRef.current;
    if (!a) { const t = setTimeout(cb, 50); return () => clearTimeout(t); }
    const evs = ['timeupdate', 'durationchange', 'loadedmetadata', 'seeked', 'emptied'];
    evs.forEach((e) => a.addEventListener(e, cb));
    return () => evs.forEach((e) => a.removeEventListener(e, cb));
  }, [audioRef]);
  const snap = useCallback(() => {
    const a = audioRef.current;
    if (!a) return '0|0';
    return `${Math.floor(a.currentTime * 4) / 4}|${isFinite(a.duration) ? a.duration : 0}`;
  }, [audioRef]);
  const s = useSyncExternalStore(subscribe, snap, () => '0|0');
  const [t, d] = s.split('|').map(Number);
  return { time: t, duration: d };
}

export const fmtTime = (s) => {
  s = Math.max(0, Math.floor(s || 0));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`;
};
export const fmtLong = (s) => {
  s = Math.floor(s || 0);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  if (h) return `${pl(h, 'hour')} ${pl(m, 'minute')}`;
  if (m) return pl(m, 'minute');
  return pl(s % 60, 'second');
};
export const fmtDate = (ms) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
