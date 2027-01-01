'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { t, setCurrentLang, plural as pluralize, formatDate, LANG_COOKIE } from '@/lib/i18n';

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
  return randomCover(track?.id || playlist?.trackIds?.[0] || playlist?.id);
};

// Cover library (public/covers): songs with no picture of their own get one of these.
// The pick comes from the song's id, so a song always keeps the same cover.
let COVER_LIB = [];
export const setCoverLib = (list) => { if (Array.isArray(list)) COVER_LIB = list; };
function randomCover(seed) {
  if (!seed || !COVER_LIB.length) return null;
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0;
  return `/covers/${encodeURIComponent(COVER_LIB[h % COVER_LIB.length])}`;
}

const streamUrl = (id) => `/api/stream/${id}`;
const isIOS = () => typeof navigator !== 'undefined'
  && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

export function StoreProvider({ children, initialLang = 'en' }) {
  const [library, setLibrary] = useState({ playlists: [], tracks: [], charts: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [later, setLater] = usePersisted('later', []);
  const [history, setHistory] = usePersisted('history', []);
  const [plays, setPlays] = usePersisted('plays', {});
  const [listenSec, setListenSec] = usePersisted('listenSec', 0);
  const [volume, setVolumeState] = usePersisted('volume', 0.8);
  const [shuffle, setShuffle] = usePersisted('shuffle', false);
  const [repeat, setRepeat] = usePersisted('repeat', 'off'); // off | all | one
  // Language comes from the server (cookie, or the browser's language on a first visit),
  // so pages are drawn in the right language from the start.
  const [lang, setLangState] = useState(initialLang);
  const setLang = useCallback((l) => {
    setLangState(l);
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
  }, []);
  setCurrentLang(lang);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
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
      setCoverLib(data.covers);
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
    // Tell iPhones this page is a music player, so sound may go on with the screen locked.
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    return () => { a.pause(); a.src = ''; };
  }, []);
  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume; }, [volume]);

  const report = useRef({ id: null, sec: 0, sent: false });
  const pendingSec = useRef(0);
  // With the screen locked, a phone freezes the page as soon as it goes silent. So the next song is
  // picked and downloaded while the current one still plays, and can start with no gap.
  const plan = useRef(null);       // id of the next song when shuffling
  const preload = useRef(null);    // { id, url, ctrl, failedAt }
  const blobUrl = useRef(null);    // downloaded song that is playing now
  const resumeOnShow = useRef(false);
  const dropPreload = useCallback(() => {
    const p = preload.current;
    preload.current = null;
    if (p) { p.ctrl.abort(); if (p.url) URL.revokeObjectURL(p.url); }
  }, []);
  useEffect(() => () => {
    dropPreload();
    if (blobUrl.current) { URL.revokeObjectURL(blobUrl.current); blobUrl.current = null; }
  }, [dropPreload]);

  // Queue position that follows the current song, or -1 at the end of the queue.
  const nextIndex = useCallback(() => {
    const { queue: q, index: i, repeat: r, shuffle: s } = st.current;
    if (!q.length) return -1;
    if (s && q.length > 1) {
      let n = plan.current ? q.indexOf(plan.current) : -1;
      if (n < 0 || n === i) { do { n = Math.floor(Math.random() * q.length); } while (n === i); }
      plan.current = q[n];
      return n;
    }
    if (i + 1 < q.length) return i + 1;
    return r === 'all' ? 0 : -1;
  }, []);

  const preloadNext = useCallback(() => {
    const n = st.current.repeat === 'one' ? -1 : nextIndex();
    const id = n >= 0 && n !== st.current.index ? st.current.queue[n] : null;
    const old = preload.current;
    if (old && old.id === id && !(old.failedAt && Date.now() - old.failedAt > 20000)) return;
    dropPreload();
    if (!id) return;
    const p = { id, url: null, ctrl: new AbortController(), failedAt: 0 };
    preload.current = p;
    fetch(streamUrl(id), { signal: p.ctrl.signal })
      .then((res) => { if (!res.ok) throw new Error(String(res.status)); return res.blob(); })
      .then((b) => { if (preload.current === p) p.url = URL.createObjectURL(b); })
      .catch(() => { p.failedAt = Date.now(); }); // it will be streamed instead
  }, [nextIndex, dropPreload]);

  const startAudio = useCallback(() => {
    resumeOnShow.current = false;
    audioRef.current.play().catch((e) => {
      if (e?.name === 'AbortError') return; // another song was started
      setPlaying(false);
      if (document.visibilityState === 'hidden') resumeOnShow.current = true;
    });
  }, []);

  const loadAndPlay = useCallback((id) => {
    const a = audioRef.current;
    if (!a || !id) return;
    report.current = { id, sec: 0, sent: false, retried: false };
    plan.current = null;
    const oldBlob = blobUrl.current;
    const p = preload.current;
    blobUrl.current = null;
    if (p && p.id === id && p.url) { blobUrl.current = p.url; preload.current = null; }
    else dropPreload();
    a.src = blobUrl.current || streamUrl(id);
    startAudio();
    if (oldBlob) URL.revokeObjectURL(oldBlob);
    setHistory((h) => [{ id, at: Date.now() }, ...h].slice(0, 500));
    setPlays((p) => ({ ...p, [id]: (p[id] || 0) + 1 }));
  }, [setHistory, setPlays, startAudio, dropPreload]);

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
    const { queue: q, repeat: r } = st.current;
    if (!q.length) return;
    if (auto && r === 'one') { audioRef.current.currentTime = 0; startAudio(); return; }
    let n = nextIndex();
    if (n < 0) {
      if (!auto) n = 0;
      else { setPlaying(false); return; }
    }
    setIndex(n); loadAndPlay(q[n]);
  }, [loadAndPlay, nextIndex, startAudio]);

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
    resumeOnShow.current = false;
    if (a.paused) a.play().catch(() => {}); else a.pause();
  }, [library.tracks, playList]);

  const seek = useCallback((t) => { const a = audioRef.current; if (a && isFinite(t)) a.currentTime = t; }, []);
  const setVolume = useCallback((v) => setVolumeState(Math.max(0, Math.min(1, v))), [setVolumeState]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const ios = isIOS();
    let lastT = 0;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => next(true);
    const onErr = () => {
      const rep = report.current;
      // A dropped connection: reconnect once at the same spot before skipping the song.
      if (a.src && rep.id && !rep.retried) {
        rep.retried = true;
        const at = a.currentTime;
        const wasPlaying = !a.paused;
        a.src = streamUrl(rep.id);
        if (at > 0) a.addEventListener('loadedmetadata', () => { if (report.current === rep) a.currentTime = at; }, { once: true });
        if (wasPlaying) startAudio();
        return;
      }
      if (a.src) { notify(t('toast.cantPlay')); setTimeout(() => next(true), 800); }
    };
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
      if (a.paused) return;
      if (t > 10 || t > a.duration / 2) preloadNext();
      // A locked iPhone may never report that a song ended, so change songs just before the end.
      if (ios && document.visibilityState === 'hidden' && a.duration - t < 0.6
        && (st.current.repeat === 'one' || nextIndex() >= 0)) next(true);
    };
    const flush = () => { if (pendingSec.current > 0) { const d = pendingSec.current; pendingSec.current = 0; setListenSec((s) => s + d); } };
    const iv = setInterval(flush, 15000);
    const onHide = () => {
      if (document.visibilityState === 'hidden') flush();
      else if (resumeOnShow.current) startAudio();
    };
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
  }, [next, nextIndex, preloadNext, startAudio, notify, setListenSec]);

  // Media Session (lock screen / headphones controls)
  useEffect(() => {
    if (!('mediaSession' in navigator) || !current) return;
    const pl = playlistMap.get(current.playlistId);
    const art = coverUrl(current, pl);
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.title, artist: current.artist || t('common.unknownArtist'), album: current.album || pl?.name || '',
      artwork: art ? [{ src: art, sizes: '512x512' }] : [],
    });
    navigator.mediaSession.setActionHandler('play', () => audioRef.current?.play());
    navigator.mediaSession.setActionHandler('pause', () => audioRef.current?.pause());
    navigator.mediaSession.setActionHandler('previoustrack', prev);
    navigator.mediaSession.setActionHandler('nexttrack', () => next(false));
    try { navigator.mediaSession.setActionHandler('seekto', (d) => seek(d.seekTime)); } catch {}
  }, [current, playlistMap, prev, next, seek]);

  useEffect(() => {
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = playing ? 'playing' : current ? 'paused' : 'none';
  }, [playing, current]);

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
  const isLater = useCallback((id) => later.includes(id), [later]);
  const toggleLater = useCallback((id) => {
    const has = later.includes(id);
    setLater((l) => has ? l.filter((x) => x !== id) : [...l.filter((x) => x !== id), id]);
    notify(has ? t('toast.removedLater') : t('toast.addedLater'));
  }, [later, setLater, notify]);
  const addToQueue = useCallback((id, playNext = false) => {
    const { queue: q, index: i } = st.current;
    if (!q.length) { playAt([id], 0); return; }
    const nq = [...q];
    nq.splice(playNext ? i + 1 : nq.length, 0, id);
    setQueue(nq);
    notify(playNext ? t('toast.playNext') : t('toast.addedQueue'));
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

  const value = {
    library, charts: library.charts || {}, loading, error, refresh, trackMap, playlistMap,
    lang, setLang, later, history, plays, listenSec, isLater, toggleLater, clearHistory,
    queue, index, current, playing, volume, shuffle, repeat, audioRef,
    playList, toggle, next, prev, seek, setVolume, setShuffle, cycleRepeat, addToQueue, removeFromQueue, jumpTo,
    notify, toast,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// Subscribe to audio time without re-rendering the whole app
export function useAudioTime() {
  const { audioRef } = useStore();
  const subscribe = useCallback((cb) => {
    // The <audio> element is created just after the first render, so wait for it, then listen.
    const evs = ['timeupdate', 'durationchange', 'loadedmetadata', 'seeked', 'emptied'];
    let a = null;
    let poll = null;
    const attach = () => {
      a = audioRef.current;
      if (!a) return false;
      evs.forEach((e) => a.addEventListener(e, cb));
      cb();
      return true;
    };
    if (!attach()) poll = setInterval(() => { if (attach()) { clearInterval(poll); poll = null; } }, 50);
    return () => {
      if (poll) clearInterval(poll);
      if (a) evs.forEach((e) => a.removeEventListener(e, cb));
    };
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
  if (h) return `${pluralize(h, 'hour')} ${pluralize(m, 'minute')}`;
  if (m) return pluralize(m, 'minute');
  return pluralize(s % 60, 'second');
};
export const fmtDate = (ms) => formatDate(ms);
// A song counts as new for 3 days after it was added.
export const NEW_DAYS = 3;
export const isNew = (track) => !!track?.addedAt && Date.now() - track.addedAt < NEW_DAYS * 86400000;

export const plural = pluralize;
export { t };
