'use client';
import Link from 'next/link';
import { useMemo, useRef } from 'react';
import { coverUrl, fmtLong, useStore } from '@/components/Store';
import Cover from '@/components/Cover';
import TrackList from '@/components/TrackList';
import { IDownload, ITrash, IPlus } from '@/components/Icons';

export default function MyStats() {
  const { library, plays, history, favorites, later, listenSec, trackMap, playlistMap, exportData, importData, clearAll } = useStore();
  const fileRef = useRef(null);
  const most = useMemo(() => library.tracks.filter((t) => plays[t.id]).sort((a, b) => plays[b.id] - plays[a.id]), [library.tracks, plays]);
  const totalPlays = most.reduce((a, t) => a + plays[t.id], 0);
  const days = useMemo(() => {
    const out = [];
    for (let i = 13; i >= 0; i--) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i); out.push({ d, n: 0 }); }
    for (const h of history) {
      const d = new Date(h.at); d.setHours(0, 0, 0, 0);
      const slot = out.find((x) => x.d.getTime() === d.getTime());
      if (slot) slot.n++;
    }
    return out;
  }, [history]);
  const maxDay = Math.max(1, ...days.map((d) => d.n));
  const topArtists = useMemo(() => {
    const m = new Map();
    for (const t of most) { const k = t.artist || 'Unknown artist'; const a = m.get(k) || { name: k, plays: 0, t }; a.plays += plays[t.id]; m.set(k, a); }
    return [...m.values()].sort((a, b) => b.plays - a.plays).slice(0, 6);
  }, [most, plays]);
  const maxA = Math.max(1, ...topArtists.map((a) => a.plays));

  return (
    <div className="stats-page">
      <h1>My Stats</h1>
      <p className="muted small">Your own listening, saved in this browser on this device.</p>
      <div className="kpis">
        <Kpi label="Songs played" value={totalPlays} />
        <Kpi label="Listening time" value={fmtLong(listenSec)} />
        <Kpi label="Favorites" value={favorites.filter((id) => trackMap.has(id)).length} />
        <Kpi label="Listen later" value={later.filter((id) => trackMap.has(id)).length} />
      </div>
      <div className="stats-grid">
        <div className="card">
          <h4>Plays, last 14 days</h4>
          <div className="bars" role="img" aria-label="Plays per day over the last 14 days">
            {days.map((d) => (
              <div key={d.d.getTime()} className="bar-col" title={`${d.d.toLocaleDateString()}: ${d.n} plays`}>
                <span className="bar-n">{d.n || ''}</span>
                <div className="bar" style={{ height: `${(d.n / maxDay) * 100}%` }} />
                <span className="bar-l">{d.d.getDate()}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h4>Your top artists</h4>
          {!topArtists.length && <div className="muted small">Play some songs to see your favourite artists.</div>}
          {topArtists.map((a) => (
            <Link key={a.name} href={`/artist/${encodeURIComponent(a.name)}`} className="hbar-row">
              <Cover src={coverUrl(a.t, playlistMap.get(a.t.playlistId))} seed={a.name} size={32} radius={8} />
              <div className="hbar-main"><div className="hbar-top"><span>{a.name}</span><span className="muted">{a.plays}</span></div>
                <div className="hbar"><i style={{ width: `${(a.plays / maxA) * 100}%` }} /></div></div>
            </Link>
          ))}
        </div>
      </div>
      <h3 className="mt">Your most played</h3>
      <TrackList ids={most.slice(0, 20).map((t) => t.id)} emptyText="Play some songs to build your stats." />

      <div className="card data-card mt">
        <h3>Your data</h3>
        <p className="muted small">
          No account needed: your favorites, Listen Later, history and stats are saved only in this browser.
          They stay when you come back on this device, but clearing browser data or using another phone or computer starts fresh.
          To move them, save a backup here and open it on the other device.
        </p>
        <div className="row gap wrap">
          <button className="btn primary" onClick={exportData}><IDownload size={16} /> Save backup</button>
          <button className="btn ghost" onClick={() => fileRef.current?.click()}><IPlus size={16} /> Restore backup</button>
          <button className="btn ghost" onClick={() => { if (confirm('Delete your favorites, Listen Later, history and stats on this device?')) clearAll(); }}><ITrash size={16} /> Clear</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importData(f); e.target.value = ''; }} />
        </div>
      </div>
    </div>
  );
}
function Kpi({ label, value }) {
  return <div className="kpi"><div className="lbl">{label}</div><div className="num">{value}</div></div>;
}
